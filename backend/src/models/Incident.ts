
import mongoose, { Schema } from "mongoose";

const incidentSchema = new Schema(
  {
    incidentId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium"
    },
    service: {
      type: String,
      required: true,
      trim: true
    },
    environment: {
      type: String,
      default: "production"
    },
    repository: {
      type: String,
      required: true
    },
    commitHash: {
      type: String,
      default: ""
    },
    evidence: [{
      type: String
    }],
    mappingConfidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.8
    },
    status: {
      type: String,
      enum: ["open", "investigating", "resolved", "closed"],
      default: "open"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Incident", incidentSchema);
