import { z } from "zod";
import { planRadiusKm } from "../middleware/roles.js";
import { searchOsmBusinesses } from "../services/osmDiscoveryService.js";

const searchSchema = z
  .object({
    query: z.string().min(2),
    location: z.string().optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().min(1),
    minRating: z.coerce.number().min(0).max(5).optional(),
  })
  .refine((data) => data.location || (data.lat != null && data.lng != null), {
    message: "Either location or lat/lng coordinates are required",
  });

export async function discoverBusinesses(req, res) {
  const payload = searchSchema.parse(req.query);
  const subscriptionPlan = req.user?.subscriptionPlan || "basic";
  const maxRadius = req.user ? planRadiusKm[subscriptionPlan] || 10 : 10;
  if (payload.radiusKm > maxRadius) {
    return res.status(403).json({
      message: `Your ${subscriptionPlan} plan supports up to ${maxRadius} km radius`,
    });
  }
  const result = await searchOsmBusinesses(payload);
  res.json({
    ...result,
    limit: { radiusKm: maxRadius },
    provider: "openstreetmap",
    plan: subscriptionPlan,
  });
}
