import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = () => process.env.JWT_SECRET || "trivago-dev-secret-change-me";

export const generateToken = (id) =>
  jwt.sign({ id }, JWT_SECRET(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET());
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};
