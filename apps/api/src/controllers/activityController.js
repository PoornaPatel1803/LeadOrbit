import { fn, col, literal } from "sequelize";
import { ActivityLog, Business, Campaign, Lead } from "../models/index.js";

export async function dashboard(req, res) {
  const [leadCount, businessCount, campaignCount, stageRows, activity] = await Promise.all([
    Lead.count(),
    Business.count(),
    Campaign.count(),
    Lead.findAll({ attributes: ["stage", [fn("COUNT", col("id")), "count"]], group: ["stage"], raw: true }),
    ActivityLog.findAll({ order: [["createdAt", "DESC"]], limit: 12 })
  ]);
  const wonValue = await Lead.sum("value", { where: { stage: "won" } });
  res.json({ leadCount, businessCount, campaignCount, wonValue: wonValue || 0, stages: stageRows, activity });
}
