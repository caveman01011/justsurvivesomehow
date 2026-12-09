import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET missing from the .env file");
  process.exit(1);
}

await connectDB();

app.listen(PORT, () =>
  console.log(`API running on http://localhost:${PORT}`)
);
