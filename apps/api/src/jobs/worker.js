import { Worker } from "bullmq";
import { getRedisConnection } from "../config/redis.js";
import { verifyLead } from "../services/verificationService.js";

export function startWorkers() {
  const redis = getRedisConnection();
  if (!redis) {
    console.log("Redis disabled; verification jobs will run inline.");
    return null;
  }
  return new Worker(
    "verification",
    async (job) => {
      if (job.name === "verify-lead") return verifyLead(job.data.leadId);
      return null;
    },
    { connection: redis }
  );
}
