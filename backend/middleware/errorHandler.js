const HTTP_STATUS = require("../constants/httpStatus");
const { sendError } = require("../utils/apiResponse");

const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const message = error.message || "Something went wrong";
  const details =
    error.details ||
    (error.code === "ER_DUP_ENTRY" ? ["Duplicate value violates a unique constraint."] : null);

  if (process.env.NODE_ENV !== "test") {
    console.error(error);
  }

  return sendError(res, statusCode, message, details);
};

module.exports = errorHandler;
