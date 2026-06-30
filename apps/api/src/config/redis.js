import IORedis from "ioredis";
import { env } from "./env.js";

let redis;

export function getRedisConnection() {
  if (!env.redis.enabled) return null;
  if (!redis) {
    redis = new IORedis(env.redis.url, {
      maxRetriesPerRequest: null,
      lazyConnect: true,
      enableOfflineQueue: false
    });
    redis.on("error", (error) => {
      console.warn(`Redis unavailable: ${error.code || error.message}`);
    });
  }
  return redis;
}
