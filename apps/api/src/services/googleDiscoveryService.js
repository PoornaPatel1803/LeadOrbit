import axios from "axios";
import { Op } from "sequelize";
import { env } from "../config/env.js";
import { Business } from "../models/index.js";
import { haversineKm } from "../utils/geo.js";

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const GOOGLE_GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json";
const GOOGLE_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.internationalPhoneNumber",
  "places.nationalPhoneNumber",
  "places.websiteUri",
  "places.rating",
  "places.location",
  "places.types",
  "places.primaryTypeDisplayName",
  "places.googleMapsUri",
  "places.userRatingCount",
  "places.businessStatus"
].join(",");

function requireGoogleKey() {
  if (env.maps.googleMapsApiKey) return env.maps.googleMapsApiKey;
  const error = new Error("GOOGLE_MAPS_API_KEY is required for Google Places discovery");
  error.status = 400;
  throw error;
}

function firstQueryTerm(query) {
  return String(query || "").trim().split(/\s+/)[0] || query;
}

async function geocodeLocation(location, apiKey) {
  if (!location) return null;
  const { data } = await axios.get(GOOGLE_GEOCODE_URL, {
    params: { address: location, key: apiKey },
    timeout: 15000
  });

  if (data.status !== "OK" || !data.results?.length) {
    const error = new Error(`Location "${location}" was not found by Google Geocoding`);
    error.status = data.status === "ZERO_RESULTS" ? 404 : 502;
    error.details = { provider: "google", geocodingStatus: data.status, errorMessage: data.error_message };
    throw error;
  }

  const first = data.results[0];
  return {
    lat: Number(first.geometry.location.lat),
    lng: Number(first.geometry.location.lng),
    label: first.formatted_address
  };
}

function categoryLabel(place, query) {
  return place.primaryTypeDisplayName?.text || place.types?.[0]?.replace(/_/g, " ") || query;
}

function normalizePlace(place, center, query) {
  const lat = place.location?.latitude;
  const lng = place.location?.longitude;
  return {
    googlePlaceId: place.id,
    name: place.displayName?.text || "Unnamed business",
    phone: place.internationalPhoneNumber || place.nationalPhoneNumber || "",
    website: place.websiteUri || place.googleMapsUri || "",
    address: place.formattedAddress || "",
    rating: place.rating ?? null,
    lat,
    lng,
    category: categoryLabel(place, query),
    rawPayload: {
      provider: "google",
      place,
      googleMapsUri: place.googleMapsUri,
      userRatingCount: place.userRatingCount,
      distanceKm: center && lat && lng ? haversineKm(center, { lat, lng }) : null
    },
    cacheExpiresAt: new Date(Date.now() + CACHE_TTL_MS)
  };
}

async function findCachedBusinesses({ query, location, center, radiusKm, minRating }) {
  const term = firstQueryTerm(query);
  const cached = await Business.findAll({
    where: {
      [Op.and]: [
        { googlePlaceId: { [Op.notLike]: "mock_%" } },
        { googlePlaceId: { [Op.notLike]: "osm_%" } }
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
    .filter((business) => !minRating || Number(business.rating || 0) >= Number(minRating))
    .filter((business) => {
      if (!center || !business.lat || !business.lng) return true;
      return haversineKm(center, { lat: Number(business.lat), lng: Number(business.lng) }) <= Number(radiusKm);
    })
    .slice(0, 20);
}

export async function searchGoogleBusinesses({ query, location, radiusKm, minRating }) {
  const apiKey = requireGoogleKey();
  const center = await geocodeLocation(location, apiKey);
  if (!center) {
    const error = new Error("A search location is required for Google Places discovery");
    error.status = 400;
    throw error;
  }

  const cached = await findCachedBusinesses({ query, location, center, radiusKm, minRating });
  if (cached.length > 0) {
    return { businesses: cached, source: "cache", center };
  }

  try {
    const body = {
      textQuery: `${query} in ${location}`,
      maxResultCount: 20,
      locationBias: {
        circle: {
          center: { latitude: center.lat, longitude: center.lng },
          radius: Math.round(Number(radiusKm) * 1000)
        }
      }
    };

    if (minRating) body.minRating = Number(minRating);

    const { data } = await axios.post(GOOGLE_TEXT_SEARCH_URL, body, {
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": FIELD_MASK
      },
      timeout: 30000
    });

    const normalized = (data.places || [])
      .map((place) => normalizePlace(place, center, query))
      .filter((business) => business.googlePlaceId && business.name && business.lat && business.lng)
      .filter((business) => {
        const distance = business.rawPayload.distanceKm;
        return distance === null || distance <= Number(radiusKm);
      })
      .slice(0, 20);

    if (!normalized.length) {
      const error = new Error(`No Google Places businesses matched "${query}" near "${location}" within ${radiusKm} km`);
      error.status = 404;
      error.details = { provider: "google", query, location, radiusKm };
      throw error;
    }

    const businesses = await Promise.all(normalized.map((item) => Business.upsert(item).then(([business]) => business)));
    return { businesses, source: "google_places", center };
  } catch (error) {
    if (error.status && !axios.isAxiosError(error)) throw error;
    const reason = error.response?.data?.error?.message || error.response?.data?.error_message || error.code || error.message;
    const discoveryError = new Error(`Google Places discovery failed: ${reason}`);
    discoveryError.status = 502;
    discoveryError.details = { provider: "google", query, location, radiusKm, reason };
    throw discoveryError;
  }
}
