
import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import RepositoryMapping from "../models/RepositoryMapping.js";
import Activity from "../models/Activity.js";

const mappingSchema = z.object({
  service: z.string().trim().min(2),
  repository: z.string().trim().min(2),
  defaultBranch: z.string().trim().min(1).optional()
});

export async function getMappings(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const mappings = await RepositoryMapping.find().sort({ service: 1 });
    res.json({ success: true, count: mappings.length, mappings });
  } catch (error) {
    next(error);
  }
}

export async function createMapping(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed = mappingSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        errors: parsed.error.issues
      });
    }

    const existing = await RepositoryMapping.findOne({
      service: parsed.data.service
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A mapping already exists for this service."
      });
    }

    const mapping = await RepositoryMapping.create(parsed.data);

    await Activity.create({
      action: "repository_mapping_created",
      entityType: "repository_mapping",
      entityId: String(mapping._id),
      message: `${mapping.service} mapped to ${mapping.repository}`
    });

    return res.status(201).json({
      success: true,
      mapping
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMapping(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed = mappingSchema.partial().safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        errors: parsed.error.issues
      });
    }

    const mapping = await RepositoryMapping.findByIdAndUpdate(
      req.params.id,
      parsed.data,
      { new: true, runValidators: true }
    );

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Repository mapping not found."
      });
    }

    await Activity.create({
      action: "repository_mapping_updated",
      entityType: "repository_mapping",
      entityId: String(mapping._id),
      message: `Repository mapping updated for ${mapping.service}`
    });

    return res.json({ success: true, mapping });
  } catch (error) {
    next(error);
  }
}

export async function deleteMapping(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const mapping = await RepositoryMapping.findByIdAndDelete(
      req.params.id
    );

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Repository mapping not found."
      });
    }

    await Activity.create({
      action: "repository_mapping_deleted",
      entityType: "repository_mapping",
      entityId: String(mapping._id),
      message: `Repository mapping deleted for ${mapping.service}`
    });

    return res.json({
      success: true,
      message: "Repository mapping deleted."
    });
  } catch (error) {
    next(error);
  }
}
