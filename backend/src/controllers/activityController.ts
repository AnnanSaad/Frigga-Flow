
import { Request, Response } from "express";
import Activity from "../models/Activity.js";

export async function getActivities(_req: Request, res: Response) {
  const activities = await Activity.find()
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    count: activities.length,
    data: activities
  });
}
