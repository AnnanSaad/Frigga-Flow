
import mongoose, { Schema } from "mongoose";

const hypothesisSchema = new Schema(
  {
    cause: {
      type: String,
      required: true
    },
    reasoning: {
      type: String,
      required: true
    },
    confidence: {
      type: String,
      enum: ["low", "medium"],
      default: "low"
    }
  },
  { _id: false }
);

const githubFileSchema = new Schema(
  {
    filename: {
      type: String,
      required: true
    },
    status: String,
    additions: Number,
    deletions: Number,
    changes: Number,
    patch: String,
    sourceContent: {
      type: String,
      default: undefined
    },
    sourceFetchStatus: {
      type: String,
      enum: ["fetched", "skipped", "failed"],
      default: "skipped"
    }
  },
  { _id: false }
);

const codeFindingSchema = new Schema(
  {
    filename: {
      type: String,
      required: true
    },
    symbols: {
      type: [String],
      default: []
    },
    matchedSignals: {
      type: [String],
      default: []
    },
    addedLines: {
      type: [String],
      default: []
    },
    removedLines: {
      type: [String],
      default: []
    },
    reasoning: {
      type: String,
      default: ""
    },
    confidence: {
      type: String,
      enum: ["low", "medium"],
      default: "low"
    }
  },
  { _id: false }
);

const githubContextSchema = new Schema(
  {
    available: {
      type: Boolean,
      default: false
    },
    repository: {
      type: String,
      default: ""
    },
    commitHash: {
      type: String,
      default: ""
    },
    commitMessage: {
      type: String,
      default: ""
    },
    commitUrl: {
      type: String,
      default: ""
    },
    author: {
      type: String,
      default: ""
    },
    committedAt: {
      type: String,
      default: ""
    },
    files: {
      type: [githubFileSchema],
      default: []
    },
    codeFindings: {
      type: [codeFindingSchema],
      default: []
    },
    warnings: {
      type: [String],
      default: []
    }
  },
  { _id: false }
);

const investigationSchema = new Schema(
  {
    summary: {
      type: String,
      default: ""
    },
    hypotheses: {
      type: [hypothesisSchema],
      default: []
    },
    recommendedChecks: {
      type: [String],
      default: []
    },
    missingContext: {
      type: [String],
      default: []
    },
    evidence: {
      type: [String],
      default: []
    },
    requiresHumanVerification: {
      type: Boolean,
      default: true
    }
  },
  { _id: false }
);

const verificationSchema = new Schema(
  {
    status: {
      type: String,
      enum: ["not_verified", "verified", "unresolved", "monitoring"],
      default: "not_verified"
    },
    summary: {
      type: String,
      default: ""
    },
    evidence: {
      type: [String],
      default: []
    },
    verifiedAt: {
      type: Date,
      default: undefined
    }
  },
  { _id: false }
);

const taskSchema = new Schema(
  {
    incident: {
      type: Schema.Types.ObjectId,
      ref: "Incident",
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    investigation: {
      type: investigationSchema,
      default: undefined
    },
    githubContext: {
      type: githubContextSchema,
      default: undefined
    },
    verification: {
      type: verificationSchema,
      default: () => ({})
    },
    status: {
      type: String,
      enum: [
        "pending_approval",
        "approved",
        "in_progress",
        "completed",
        "rejected"
      ],
      default: "pending_approval"
    },
    adapter: {
      type: String,
      default: "CodeZero-ready (simulated)"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
