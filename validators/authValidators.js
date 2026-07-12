const { body } = require("./commonValidators");
const { ROLE_VALUES } = require("../constants/roles");

const registerValidator = [
  body("fullName").trim().notEmpty().withMessage("Full name is required"),
  body("email").isEmail().withMessage("A valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  body("role").isIn(ROLE_VALUES).withMessage("role is invalid"),
  body("phone").optional().isLength({ min: 10, max: 20 }).withMessage("phone is invalid"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean")
];

const changePasswordValidator = [
  body("currentPassword").isLength({ min: 8 }).withMessage("Current password is required"),
  body("newPassword").isLength({ min: 8 }).withMessage("New password must be at least 8 characters long")
];

module.exports = {
  registerValidator,
  changePasswordValidator
};
