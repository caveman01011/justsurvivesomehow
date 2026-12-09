import mongoose from "mongoose";

const materialSchema = new mongoose.Schema(
  {
    resource: { type: mongoose.Schema.Types.ObjectId, ref: "Resource", required: true },
    quantity: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const shelterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["temporary", "semi_permanent", "permanent"], required: true },
    description: { type: String, default: "", trim: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
    buildHours: { type: Number, min: 0 },
    capacity: { type: Number, min: 1 },
    materials: [materialSchema],
    regions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Region" }],
    steps: [{ type: String, trim: true }],
    image: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Shelter", shelterSchema);
