
import Activity from "../models/Activity.js";

interface ActivityInput {
  action: string;
  entityType: string;
  entityId?: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export async function logActivity(data: ActivityInput) {
  return Activity.create(data);
}
