import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["plant", "animal", "material"], required: true },
    regions: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Region" }],
      validate: { validator: (v) => v.length > 0, message: "Pick at least one region." },
    },
    description: { type: String, default: "", trim: true },
    safety: {
      type: String,
      enum: ["edible", "needs_preparation", "toxic", "unknown"],
      default: "unknown",
    },
    method: { type: String, enum: ["hunt", "fish", "trap", null], default: null },
    usage: { type: String, default: "", trim: true },
    growable: { type: Boolean, default: false },
    raisable: { type: Boolean, default: false },
    image: { type: String, default: null },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    foodCategory: {
      type: String,
      enum: [
        "game", "fish", "bird", "reptile", "insect",
        "fruit", "root", "leaf", "seed", "mushroom",
        null,
      ],
      default: null,
    },
    animalGroup: {
      type: String,
      enum: ["dangerous", "huntable", "livestock", null],
      default: null,
    },
  },
  { timestamps: true }
);

resourceSchema.index({ regions: 1, type: 1 });

export default mongoose.model("Resource", resourceSchema);
