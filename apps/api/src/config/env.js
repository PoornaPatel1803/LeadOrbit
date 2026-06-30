import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || "leadorbit",
    user: process.env.DB_USER || "leadorbit",
    password: process.env.DB_PASSWORD || "leadorbit_password"
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_me",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_me",
    accessTtl: process.env.ACCESS_TOKEN_TTL || "15m",
    refreshTtl: process.env.REFRESH_TOKEN_TTL || "7d"
  },
  redis: {
    enabled: process.env.REDIS_ENABLED === "true",
    url: process.env.REDIS_URL || "redis://localhost:6379"
  },
  maps: {
    nominatimUrl: process.env.NOMINATIM_API_URL || "https://nominatim.openstreetmap.org",
    photonUrl: process.env.PHOTON_API_URL || "https://photon.komoot.io",
    overpassUrl: process.env.OVERPASS_API_URL || "https://overpass-api.de/api/interpreter",
    overpassFallbackUrl: process.env.OVERPASS_FALLBACK_URL || "https://overpass.kumi.systems/api/interpreter",
    userAgent: process.env.OSM_USER_AGENT || "LeadOrbit/1.0 (contact:admin@leadorbit.local)"
  },
  uploadsDir: process.env.UPLOADS_DIR || "uploads",
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "LeadOrbit <no-reply@example.com>"
  }
};
