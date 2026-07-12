const jwt = require("jsonwebtoken");
const env = require("../config/env");
const HTTP_STATUS = require("../constants/httpStatus");
const ApiError = require("../utils/ApiError");
const { findUserById } = require("../services/userService");
const { toUser } = require("../models/userModel");

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, "Authentication token is required"));
  }

  try {
    const token = authHeader.split(" ")[1];
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await findUserById(payload.sub);

    if (!user || !user.isActive) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Authenticated user is not active");
    }

    req.user = toUser(user);
    return next();
  } catch (error) {
    if (error instanceof ApiError) {
      return next(error);
    }

    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid or expired authentication token"));
  }
};

module.exports = authenticate;
