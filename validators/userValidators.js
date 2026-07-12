const { body, idParamValidator, paginationValidators } = require("./commonValidators");
const { ROLE_VALUES } = require("../constants/roles");

const updateUserValidator = [
  ...idParamValidator,
  body("fullName").optional().trim().notEmpty().withMessage("fullName cannot be empty"),
  body("role").optional().isIn(ROLE_VALUES).withMessage("role is invalid"),
  body("phone").optional({ nullable: true }).isLength({ min: 10, max: 20 }).withMessage("phone is invalid"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean")
];

module.exports = {
  listUsersValidator: paginationValidators,
  updateUserValidator
};
