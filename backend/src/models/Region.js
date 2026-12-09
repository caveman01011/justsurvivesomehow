import mongoose from "mongoose";

const regionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    continent: { type: String, required: true, trim: true },
    climate: {
      type: String,
      enum: ["tropical", "arid", "temperate", "continental", "polar", "mountain"],
      required: true,
    },
    terrain: { type: String, trim: true },
    biomes: {
      type: [String],
      validate: { validator: (v) => v.length <= 5, message: "A region has at most 5 biomes." },
    },
    description: { type: String, default: "", trim: true },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
    image: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Region", regionSchema);
