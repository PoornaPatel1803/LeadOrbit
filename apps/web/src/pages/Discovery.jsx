import { ExternalLink, LocateFixed, MapPinned, Save, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { api } from "../services/api.js";
import { initials } from "../utils/format.js";
import { maxRadiusForPlan } from "../utils/plans.js";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function formatRadiusLimit(maxRadius) {
  return maxRadius >= 1000 ? "Unlimited" : `${maxRadius} km`;
}

function OsmBusinessMap({ businesses, center, userPosition, radiusKm }) {
  const mapNode = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef([]);
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    if (!mapNode.current || !center) return undefined;

    const mapCenter = [Number(center.lat), Number(center.lng)];

    if (!mapRef.current) {
      mapRef.current = L.map(mapNode.current, { zoomControl: true }).setView(mapCenter, 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19
      }).addTo(mapRef.current);
    }

    layersRef.current.forEach((layer) => layer.remove());
    layersRef.current = [];

    const bounds = L.latLngBounds([]);

    if (userPosition) {
      const userLatLng = [Number(userPosition.lat), Number(userPosition.lng)];
      bounds.extend(userLatLng);
      const userMarker = L.circleMarker(userLatLng, {
        radius: 8,
        color: "#1f9d76",
        fillColor: "#1f9d76",
        fillOpacity: 1,
        weight: 2
      })
        .addTo(mapRef.current)
        .bindPopup("You are here");
      layersRef.current.push(userMarker);

      if (radiusKm) {
        const radiusCircle = L.circle(userLatLng, {
          radius: Number(radiusKm) * 1000,
          color: "#1f9d76",
          fillColor: "#1f9d76",
          fillOpacity: 0.08,
          weight: 2
        }).addTo(mapRef.current);
        layersRef.current.push(radiusCircle);
      }
    }

    businesses
      .filter((business) => business.lat && business.lng)
      .forEach((business) => {
        const position = [Number(business.lat), Number(business.lng)];
        bounds.extend(position);
        const marker = L.marker(position)
          .addTo(mapRef.current)
          .bindPopup(`<strong>${business.name}</strong><br>${business.category || "Business"}`);
        layersRef.current.push(marker);
      });

    if (bounds.isValid()) {
      mapRef.current.fitBounds(bounds, { padding: [40, 40] });
    } else {
      mapRef.current.setView(mapCenter, 12);
    }

    setMapError("");
    requestAnimationFrame(() => mapRef.current?.invalidateSize());

    return () => {
      layersRef.current.forEach((layer) => layer.remove());
      layersRef.current = [];
    };
  }, [businesses, center, userPosition, radiusKm]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  if (mapError) {
    return (
      <div className="map-empty">
        <MapPinned size={28} />
        <span>{mapError}</span>
      </div>
    );
  }

  return <div ref={mapNode} className="map" />;
}

function isErrorMessage(message) {
  const lowered = message.toLowerCase();
  return (
    lowered.includes("failed") ||
    lowered.includes("required") ||
    lowered.includes("not found") ||
    lowered.includes("no businesses") ||
    lowered.includes("denied") ||
    lowered.includes("unavailable")
  );
}

function useDeviceLocation() {
  const [position, setPosition] = useState(null);
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function refresh() {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (coords) => {
        setPosition({
          lat: coords.coords.latitude,
          lng: coords.coords.longitude,
        });
        setLabel("Your current location");
        setLoading(false);
      },
      (geoError) => {
        const messages = {
          1: "Location permission denied. Allow location access to search near you.",
          2: "Your location is unavailable right now.",
          3: "Location request timed out. Try again.",
        };
        setError(messages[geoError.code] || "Could not read your location");
        setPosition(null);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  useEffect(() => {
    refresh();
  }, []);

  return { position, label, loading, error, refresh };
}

export function Discovery({ user }) {
  const maxRadius = maxRadiusForPlan(user?.subscriptionPlan);
  const defaultRadius = Math.min(10, maxRadius);

  const [query, setQuery] = useState("Dentists");
  const [radiusKm, setRadiusKm] = useState(defaultRadius);
  const [businesses, setBusinesses] = useState([]);
  const [center, setCenter] = useState(null);
  const [message, setMessage] = useState("");
  const [source, setSource] = useState("");
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const { position, label, loading: locating, error: locationError, refresh } = useDeviceLocation();

  useEffect(() => {
    setRadiusKm((current) => Math.min(Math.max(1, current), maxRadius));
  }, [maxRadius]);

  function handleRadiusChange(value) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return;
    setRadiusKm(Math.min(Math.max(1, parsed), maxRadius));
  }

  async function search() {
    if (!position) {
      setSource(locationError || "Waiting for your location before search can run.");
      return;
    }

    setMessage("");
    setSource("");
    setLoading(true);
    setSearched(true);

    try {
      const { data } = await api.get("/discovery", {
        params: {
          query,
          lat: position.lat,
          lng: position.lng,
          radiusKm,
        },
      });
      setBusinesses(data.businesses || []);
      setCenter(data.center || { lat: position.lat, lng: position.lng, label });
      if ((data.businesses || []).length === 0) {
        setSource(`No businesses matched your search within ${radiusKm} km of you.`);
      } else {
        const areaLabel = data.center?.label || label;
        setSource(
          data.warning ||
            `Showing ${data.businesses.length} results within ${radiusKm} km of ${areaLabel}`
        );
      }
    } catch (error) {
      setBusinesses([]);
      setCenter(position ? { lat: position.lat, lng: position.lng, label } : null);
      setSource(error.response?.data?.message || "Discovery failed. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  async function saveLead(business) {
    const email = window.prompt("Optional contact email for verification", "");
    try {
      await api.post("/leads", {
        businessId: business.id,
        email,
        value: 25000,
      });
      setMessage(`${business.name} saved to CRM`);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to save lead");
    }
  }

  const canSearch = Boolean(position) && !locating && !loading;
  const mapCenter = center || (position ? { lat: position.lat, lng: position.lng, label } : null);

  return (
    <div className="page-stack">
      <section className="card discovery-toolbar">
        <div className="card-head">
          <div>
            <h2>Find businesses</h2>
            <p>
              Search near your current location within your plan radius (
              {formatRadiusLimit(maxRadius)})
            </p>
          </div>
        </div>
        <div className="toolbar">
          <div className="field">
            <span>Keyword</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Dentists, Restaurants"
            />
          </div>
          <div className="field">
            <span>Your location</span>
            <div className="location-readout">
              {locating && <span>Detecting your location...</span>}
              {!locating && position && (
                <span>
                  <LocateFixed size={14} />
                  {center?.label || label}
                </span>
              )}
              {!locating && !position && (
                <span className="location-error">{locationError}</span>
              )}
              {!locating && (
                <button type="button" className="btn-soft btn-compact" onClick={refresh}>
                  Refresh
                </button>
              )}
            </div>
          </div>
          <div className="field">
            <span>Radius (km)</span>
            <input
              type="number"
              min="1"
              max={maxRadius}
              value={radiusKm}
              onChange={(e) => handleRadiusChange(e.target.value)}
            />
            <span className="field-hint">Max {formatRadiusLimit(maxRadius)} on your plan</span>
          </div>
          <button className="btn-primary" onClick={search} disabled={!canSearch}>
            <Search size={17} />
            {loading ? "Searching..." : locating ? "Locating..." : "Search"}
          </button>
        </div>
      </section>

      {message && <div className="alert alert-success">{message}</div>}
      {source && (
        <div className={`alert ${isErrorMessage(source) ? "alert-warning" : "alert-success"}`}>
          {source}
        </div>
      )}

      {mapCenter && (businesses.length > 0 || searched) && (
        <section className="card map-card">
          <OsmBusinessMap
            businesses={businesses}
            center={mapCenter}
            userPosition={position}
            radiusKm={radiusKm}
          />
        </section>
      )}

      {businesses.length > 0 && (
        <>
          <div className="results-head">
            <h2>
              Results <span className="chip">{businesses.length}</span>
            </h2>
          </div>
          <div className="results-grid">
            {businesses.map((business) => (
              <article className="biz-card" key={business.id}>
                <div className="biz-top">
                  <div className="biz-avatar">{initials(business.name)}</div>
                  <div className="biz-meta">
                    <h3>{business.name}</h3>
                    <span>
                      {business.category || "Business"} | OpenStreetMap
                      {business.rawPayload?.distanceKm != null &&
                        ` | ${Number(business.rawPayload.distanceKm).toFixed(1)} km away`}
                    </span>
                  </div>
                </div>
                <p className="biz-address">
                  {business.address || "Address unavailable"}
                </p>
                <div className="biz-foot">
                  {business.website ? (
                    <a href={business.website} target="_blank" rel="noreferrer">
                      <ExternalLink size={14} />
                      Website
                    </a>
                  ) : (
                    <span className="biz-muted">No website listed</span>
                  )}
                  <button
                    className="btn-soft"
                    onClick={() => saveLead(business)}
                  >
                    <Save size={15} />
                    Save lead
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {!loading && searched && businesses.length === 0 && (
        <div className="empty" style={{ padding: "60px 20px" }}>
          <MapPinned size={32} style={{ marginBottom: "12px", opacity: 0.5 }} />
          <p>No businesses found within {radiusKm} km of your location.</p>
          <p style={{ marginTop: "8px", fontSize: "13px", color: "var(--text-soft)" }}>
            Try a different keyword or increase the radius up to your plan limit.
          </p>
        </div>
      )}

      {!loading && !searched && !locating && (
        <div className="empty" style={{ padding: "60px 20px" }}>
          <p>
            {position
              ? "Click Search to find businesses near you on the map"
              : "Allow location access, then search for nearby businesses"}
          </p>
        </div>
      )}
    </div>
  );
}
