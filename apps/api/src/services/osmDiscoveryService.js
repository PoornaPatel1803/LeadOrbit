import axios from "axios";
import { Op } from "sequelize";
import { env } from "../config/env.js";
import { Business } from "../models/index.js";
import { haversineKm } from "../utils/geo.js";

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const categoryMap = [
  ["dentist", ['nwr["amenity"="dentist"]']],
  ["garage", ['nwr["shop"="car_repair"]', 'nwr["amenity"="vehicle_inspection"]', 'nwr["craft"="mechanic"]']],
  ["mechanic", ['nwr["shop"="car_repair"]', 'nwr["craft"="mechanic"]']],
  ["car repair", ['nwr["shop"="car_repair"]', 'nwr["craft"="mechanic"]']],
  ["restaurant", ['nwr["amenity"="restaurant"]', 'nwr["amenity"="cafe"]']],
  ["food", ['nwr["amenity"="restaurant"]', 'nwr["amenity"="fast_food"]', 'nwr["amenity"="cafe"]']],
  ["marketing", ['nwr["office"="advertising_agency"]', 'nwr["office"="company"]']],
  ["agency", ['nwr["office"="advertising_agency"]', 'nwr["office"="company"]']],
  ["fitness", ['nwr["leisure"="fitness_centre"]', 'nwr["sport"="fitness"]']],
  ["gym", ['nwr["leisure"="fitness_centre"]']],
  ["salon", ['nwr["shop"="hairdresser"]', 'nwr["shop"="beauty"]']],
  ["hotel", ['nwr["tourism"="hotel"]', 'nwr["tourism"="guest_house"]']],
  ["clinic", ['nwr["amenity"="clinic"]', 'nwr["healthcare"="clinic"]']],
  ["hospital", ['nwr["amenity"="hospital"]', 'nwr["healthcare"="hospital"]']],
  ["school", ['nwr["amenity"="school"]']],
  ["real estate", ['nwr["office"="estate_agent"]']],
  ["insurance", ['nwr["office"="insurance"]']],
  ["default", ['nwr["name"]["phone"]', 'nwr["name"]["website"]', 'nwr["name"]["contact:website"]']]
];

function headers() {
  return {
    "User-Agent": env.maps.userAgent,
    Accept: "application/json",
    "Accept-Language": "en"
  };
}

function firstQueryTerm(query) {
  return String(query || "").trim().split(/\s+/)[0] || query;
}

function pickCategoryFilters(query) {
  const lowered = query.toLowerCase();
  const match = categoryMap.find(([key]) => key !== "default" && lowered.includes(key));
  return match?.[1] || categoryMap.find(([key]) => key === "default")[1];
}

async function geocodeWithNominatim(location) {
  const { data } = await axios.get(`${env.maps.nominatimUrl}/search`, {
    headers: headers(),
    params: { q: location, format: "jsonv2", limit: 1 },
    timeout: 15000
  });
  const first = data?.[0];
  if (!first) return null;
  return {
    lat: Number(first.lat),
    lng: Number(first.lon),
    label: first.display_name,
    source: "nominatim"
  };
}

async function geocodeWithPhoton(location) {
  const { data } = await axios.get(`${env.maps.photonUrl}/api`, {
    headers: headers(),
    params: { q: location, limit: 1 },
    timeout: 15000
  });
  const first = data?.features?.[0];
  if (!first?.geometry?.coordinates) return null;
  const [lng, lat] = first.geometry.coordinates;
  const props = first.properties || {};
  const label = [props.name, props.city, props.state, props.country].filter(Boolean).join(", ");
  return { lat: Number(lat), lng: Number(lng), label: label || location, source: "photon" };
}

async function reverseGeocode(lat, lng) {
  const { data } = await axios.get(`${env.maps.nominatimUrl}/reverse`, {
    headers: headers(),
    params: { lat, lon: lng, format: "jsonv2" },
    timeout: 15000
  });
  return data?.display_name || `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`;
}

async function geocodeLocation(location) {
  if (!location) return null;

  try {
    const nominatimResult = await geocodeWithNominatim(location);
    if (nominatimResult) return nominatimResult;
  } catch (error) {
    if (error.response?.status === 404) throw error;
  }

  try {
    const photonResult = await geocodeWithPhoton(location);
    if (photonResult) return photonResult;
  } catch {
    // fall through to not-found error below
  }

  const notFoundError = new Error(`Location "${location}" was not found`);
  notFoundError.status = 404;
  notFoundError.details = { provider: "openstreetmap", location };
  throw notFoundError;
}

async function resolveSearchCenter({ location, lat, lng }) {
  if (lat != null && lng != null) {
    let label;
    try {
      label = await reverseGeocode(lat, lng);
    } catch {
      label = `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`;
    }
    return {
      lat: Number(lat),
      lng: Number(lng),
      label,
      source: "device"
    };
  }

  if (location) return geocodeLocation(location);

  const error = new Error("A search location is required");
  error.status = 400;
  throw error;
}

function buildOverpassQuery({ query, center, radiusKm }) {
  const radiusMeters = Math.round(Number(radiusKm) * 1000);
  const filters = pickCategoryFilters(query);
  const blocks = filters.flatMap((filter) => {
    if (!filter.startsWith("nwr")) return [`${filter}(around:${radiusMeters},${center.lat},${center.lng});`];
    const selector = filter.slice(3);
    return ["node", "way", "relation"].map(
      (type) => `${type}${selector}(around:${radiusMeters},${center.lat},${center.lng});`
    );
  }).join("\n");
  return `
    [out:json][timeout:25];
    (
      ${blocks}
    );
    out center tags 40;
  `;
}

async function queryOverpass(queryString) {
  const endpoints = [env.maps.overpassUrl, env.maps.overpassFallbackUrl].filter(Boolean);
  let lastError;

  for (const endpoint of endpoints) {
    try {
      const { data } = await axios.get(endpoint, {
        headers: headers(),
        params: { data: queryString },
        timeout: 35000
      });
      return data;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}

function normalizeElement(element, center, query) {
  const tags = element.tags || {};
  const lat = element.lat || element.center?.lat;
  const lng = element.lon || element.center?.lon;
  const website = tags.website || tags["contact:website"] || "";
  const phone = tags.phone || tags["contact:phone"] || "";
  const address = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"],
    tags["addr:state"]
  ].filter(Boolean).join(", ");

  if (!tags.name || !lat || !lng) return null;

  return {
    googlePlaceId: `osm_${element.type}_${element.id}`,
    name: tags.name,
    phone,
    website,
    address,
    rating: null,
    lat,
    lng,
    category: tags.amenity || tags.shop || tags.office || tags.leisure || query,
    rawPayload: {
      provider: "openstreetmap",
      osmType: element.type,
      osmId: element.id,
      tags,
      distanceKm: haversineKm(center, { lat, lng })
    },
    cacheExpiresAt: new Date(Date.now() + CACHE_TTL_MS)
  };
}

async function findCachedBusinesses({ query, location, center, radiusKm }) {
  const term = firstQueryTerm(query);
  const cached = await Business.findAll({
    where: {
      [Op.and]: [
        { googlePlaceId: { [Op.like]: "osm_%" } },
        { googlePlaceId: { [Op.notLike]: "mock_%" } }
      ],
      cacheExpiresAt: { [Op.gt]: new Date() },
      [Op.or]: [
        { name: { [Op.like]: `%${term}%` } },
        { category: { [Op.like]: `%${term}%` } },
        location ? { address: { [Op.like]: `%${location}%` } } : null
      ].filter(Boolean)
    },
    limit: 40,
    order: [["updatedAt", "DESC"]]
  });

  return cached
    .filter((business) => {
      if (!center || !business.lat || !business.lng) return true;
      return haversineKm(center, { lat: Number(business.lat), lng: Number(business.lng) }) <= Number(radiusKm);
    })
    .slice(0, 20);
}

export async function searchOsmBusinesses({ query, location, lat, lng, radiusKm, minRating }) {
  const center = await resolveSearchCenter({ location, lat, lng });
  const centerLabel = center.label || location || "your location";
  const cached = await findCachedBusinesses({ query, location: centerLabel, center, radiusKm });
  if (cached.length > 0) {
    return {
      businesses: cached,
      source: "cache",
      center,
      warning: minRating
        ? "OpenStreetMap data does not include business ratings; the minimum rating filter was ignored."
        : undefined
    };
  }

  try {
    const overpassQuery = buildOverpassQuery({ query, center, radiusKm });
    const data = await queryOverpass(overpassQuery);

    const normalized = (data.elements || [])
      .map((element) => normalizeElement(element, center, query))
      .filter(Boolean)
      .filter((business) => business.rawPayload.distanceKm <= Number(radiusKm))
      .sort((a, b) => a.rawPayload.distanceKm - b.rawPayload.distanceKm)
      .slice(0, 20);

    if (!normalized.length) {
      const noResultsError = new Error(
        `No businesses matched "${query}" within ${radiusKm} km of ${centerLabel}`
      );
      noResultsError.status = 404;
      noResultsError.details = { provider: "openstreetmap", query, location: centerLabel, radiusKm, center };
      throw noResultsError;
    }

    const businesses = await Promise.all(
      normalized.map((item) => Business.upsert(item).then(([business]) => business))
    );

    return {
      businesses,
      source: "openstreetmap",
      center,
      warning: minRating
        ? "OpenStreetMap data does not include business ratings; the minimum rating filter was ignored."
        : undefined
    };
  } catch (error) {
    if (error.status && !axios.isAxiosError(error)) throw error;
    const reason = error.response?.status
      ? `${error.response.status} ${String(error.response.data || "").slice(0, 120)}`
      : error.code || error.message;
    const discoveryError = new Error(`OpenStreetMap discovery failed: ${reason}`);
    discoveryError.status = 502;
    discoveryError.details = { provider: "openstreetmap", query, location: centerLabel, radiusKm, reason };
    throw discoveryError;
  }
}
