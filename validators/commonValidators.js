const { body, param, query } = require("express-validator");

const idParamValidator = [param("id").isInt({ min: 1 }).withMessage("Route id must be a positive integer")];

const paginationValidators = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100"),
  query("sortOrder").optional().isIn(["ASC", "DESC", "asc", "desc"]).withMessage("sortOrder must be ASC or DESC")
];

const loginValidator = [
  body("email").isEmail().withMessage("A valid email is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters long")
];

module.exports = {
  body,
  param,
  query,
  idParamValidator,
  paginationValidators,
  loginValidator
};
