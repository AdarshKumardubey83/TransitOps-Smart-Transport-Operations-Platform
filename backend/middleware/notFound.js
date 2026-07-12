const HTTP_STATUS = require("../constants/httpStatus");
const { sendError } = require("../utils/apiResponse");

const notFound = (req, res) =>
  sendError(res, HTTP_STATUS.NOT_FOUND, `Route not found: ${req.method} ${req.originalUrl}`);

module.exports = notFound;
