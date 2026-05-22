import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const optionalAuth = asyncHandler(async (req, _, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  // No token → anonymous visitor
  if (!token) return next();

  try {
    const decocdedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decocdedToken?._id).select(
      "-password -refreshToken"
    );

    if (user) req.user = user;
  } catch {
    // Invalid/expired token → treat as anonymous, don't throw
  }

  next();
});
