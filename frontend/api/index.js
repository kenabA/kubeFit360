// Vercel runs the whole Express app from here
import app from "../../backend/app.js";
import connectDB from "../../backend/utils/connectDB.js";

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error("Could not connect to the database:", err.message);
    return res
      .status(503)
      .json({ status: "error", message: "The server is not available" });
  }

  return app(req, res);
}
