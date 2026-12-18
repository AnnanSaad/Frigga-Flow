
import { Request, Response } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Incident from "../models/Incident.js";
import { logActivity } from "../services/activityService.js";

export async function createTask(req: Request, res: Response) {
  const { incident, title, description } = req.body;

  if (!mongoose.isValidObjectId(incident)) {
    res.status(400).json({
      success: false,
      message: "Invalid incident ID"
    });
    return;
  }

  const existingIncident = await Incident.findById(incident);

  if (!existingIncident) {
    res.status(404).json({
      success: false,
      message: "Related incident not found"
    });
    return;
  }

  const task = await Task.create({
    incident,
    title,
    description
  });

  await logActivity({
    action: "TASK_CREATED",
    entityType: "task",
    entityId: task._id.toString(),
    message: `Investigation task created for ${existingIncident.incidentId}`
  });

  res.status(201).json({
    success: true,
    data: task
  });
}

export async function getTasks(_req: Request, res: Response) {
  const tasks = await Task.find()
    .populate("incident")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: tasks.length,
    data: tasks
  });
}

export async function updateTask(req: Request, res: Response) {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404).json({
      success: false,
      message: "Task not found"
    });
    return;
  }

  const newStatus = req.body.status;

  const allowedTransitions: Record<string, string[]> = {
    pending_approval: ["approved", "rejected"],
    approved: ["in_progress"],
    in_progress: ["completed"],
    completed: [],
    rejected: []
  };

  if (!allowedTransitions[task.status]?.includes(newStatus)) {
    res.status(400).json({
      success: false,
      message: `Cannot change task status from ${task.status} to ${newStatus}`
    });
    return;
  }

  task.status = newStatus;
  await task.save();

  await logActivity({
    action: "TASK_STATUS_UPDATED",
    entityType: "task",
    entityId: task._id.toString(),
    message: `Task status changed to ${newStatus}`
  });

  res.json({
    success: true,
    data: task
  });
}

export async function recordVerification(req: Request, res: Response) {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404).json({
      success: false,
      message: "Task not found"
    });
    return;
  }

  if (task.status !== "completed") {
    res.status(400).json({
      success: false,
      message: "Complete the investigation task before recording verification"
    });
    return;
  }

  const { status, summary, evidence } = req.body;

  const allowedStatuses = [
    "verified",
    "unresolved",
    "monitoring"
  ];

  if (!allowedStatuses.includes(status)) {
    res.status(400).json({
      success: false,
      message: "Invalid verification status"
    });
    return;
  }

  if (typeof summary !== "string" || !summary.trim()) {
    res.status(400).json({
      success: false,
      message: "Verification summary is required"
    });
    return;
  }

  if (
    evidence !== undefined &&
    (!Array.isArray(evidence) ||
      !evidence.every((item: unknown) => typeof item === "string"))
  ) {
    res.status(400).json({
      success: false,
      message: "Evidence must be an array of strings"
    });
    return;
  }

  task.verification = {
    status,
    summary: summary.trim(),
    evidence: evidence || [],
    verifiedAt: new Date()
  };

  await task.save();

  await logActivity({
    action: "TASK_VERIFICATION_RECORDED",
    entityType: "task",
    entityId: task._id.toString(),
    message: `Task verification recorded: ${status}`
  });

  res.json({
    success: true,
    data: task
  });
}
