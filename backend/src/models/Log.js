import mongoose from "mongoose";

const STAGES = ["start", "growth", "mature", "harvest", "done"];

const historySchema = new mongoose.Schema(
  {
    stage: { type: String, enum: STAGES, required: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const logSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["shelter", "crop", "livestock", "hunt_fish", "note"],
      required: true,
    },
    shelter: { type: mongoose.Schema.Types.ObjectId, ref: "Shelter", default: null },
    resource: { type: mongoose.Schema.Types.ObjectId, ref: "Resource", default: null },
    region: { type: mongoose.Schema.Types.ObjectId, ref: "Region" },
    title: { type: String, required: true, trim: true },
    quantity: { type: Number, min: 0 },
    stage: { type: String, enum: STAGES, default: "start" },
    history: [historySchema],
    notes: { type: String, default: "", trim: true },
    actionDate: { type: Date, default: Date.now },
    remindAt: { type: Date, default: null },
    reminderDone: { type: Boolean, default: false },
  },
  { timestamps: true }
);

logSchema.index({ user: 1, remindAt: 1 });

export default mongoose.model("Log", logSchema);
