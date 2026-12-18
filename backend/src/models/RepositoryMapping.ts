
import mongoose, { Schema, Document } from "mongoose";

export interface IRepositoryMapping extends Document {
  service: string;
  repository: string;
  defaultBranch: string;
  active: boolean;
}

const repositoryMappingSchema = new Schema<IRepositoryMapping>(
  {
    service: { type: String, required: true, unique: true, trim: true },
    repository: { type: String, required: true, trim: true },
    defaultBranch: { type: String, default: "main" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export default mongoose.model<IRepositoryMapping>(
  "RepositoryMapping",
  repositoryMappingSchema
);
