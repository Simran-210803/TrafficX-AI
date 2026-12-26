import bcrypt from "bcryptjs";
import User from "../models/User.js";

// First run: create the initial admin from env so you can log in.
export async function ensureAdmin() {
  if ((await User.countDocuments()) > 0) return;
  const username = (process.env.ADMIN_USERNAME || "admin").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12 || password === "admin123" || password.startsWith("REPLACE_WITH_")) {
    throw new Error("Set a strong ADMIN_PASSWORD (12+ characters) before creating the initial admin.");
  }
  await User.create({
    username,
    name: "Administrator",
    role: "admin",
    passwordHash: await bcrypt.hash(password, 10),
  });
  console.log(`[auth] created initial admin "${username}"`);
}
