
import { Request, Response } from "express";
import Incident from "../models/Incident.js";
import { logActivity } from "../services/activityService.js";

export async function createIncident(req: Request, res: Response) {
  try {
    const incident = await Incident.create(req.body);

    await logActivity({
      action: "INCIDENT_CREATED",
      entityType: "incident",
      entityId: incident._id.toString(),
      message: `Incident ${incident.incidentId} was created`
    });

    res.status(201).json({
      success: true,
      data: incident
    });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(409).json({
        success: false,
        message: "An incident with this ID already exists"
      });
      return;
    }

    throw error;
  }
}

export async function getIncidents(_req: Request, res: Response) {
  const incidents = await Incident.find().sort({ createdAt: -1 });

  res.json({
    success: true,
    count: incidents.length,
    data: incidents
  });
}

export async function getIncidentById(req: Request, res: Response) {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    res.status(404).json({
      success: false,
      message: "Incident not found"
    });
    return;
  }

  res.json({ success: true, data: incident });
}

export async function updateIncident(req: Request, res: Response) {
  const incident = await Incident.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  if (!incident) {
    res.status(404).json({
      success: false,
      message: "Incident not found"
    });
    return;
  }

  await logActivity({
    action: "INCIDENT_UPDATED",
    entityType: "incident",
    entityId: incident._id.toString(),
    message: `Incident ${incident.incidentId} was updated`
  });

  res.json({ success: true, data: incident });
}
