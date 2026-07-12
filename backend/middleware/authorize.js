const HTTP_STATUS = require("../constants/httpStatus");
const ApiError = require("../utils/ApiError");

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, "Authentication is required"));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(HTTP_STATUS.FORBIDDEN, "You do not have access to this resource"));
  }

  return next();
};

module.exports = authorize;
