const { validationResult } = require("express-validator");
const HTTP_STATUS = require("../constants/httpStatus");
const ApiError = require("../utils/ApiError");

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  return next(
    new ApiError(
      HTTP_STATUS.UNPROCESSABLE_ENTITY,
      "Validation failed",
      errors.array().map((error) => error.msg)
    )
  );
};

module.exports = validateRequest;
