import { Queue } from "bullmq";
import { getRedisConnection } from "../config/redis.js";
import { verifyLead } from "../services/verificationService.js";

let verificationQueue;

function getVerificationQueue() {
  const redis = getRedisConnection();
  if (!redis) return null;
  if (!verificationQueue) {
    verificationQueue = new Queue("verification", { connection: redis });
  }
  return verificationQueue;
}

export async function enqueueLeadVerification(leadId) {
  const queue = getVerificationQueue();
  if (!queue) {
    await verifyLead(leadId);
    return { mode: "inline" };
  }
  await queue.add("verify-lead", { leadId }, { attempts: 3, backoff: { type: "exponential", delay: 5000 } });
  return { mode: "queue" };
}
