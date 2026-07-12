const { body } = require("./commonValidators");
const { PUBLIC_REGISTRATION_ROLES } = require("../constants/roles");

const registrationPayloadValidators = [
  body("fullName").trim().notEmpty().withMessage("Full name is required"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("A valid email is required")
    .isLength({ max: 160 })
    .withMessage("Email must be at most 160 characters long"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .matches(/[a-z]/)
    .withMessage("Password must include a lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Password must include an uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must include a number")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must include a special character"),
  body("role").optional().isIn(PUBLIC_REGISTRATION_ROLES).withMessage("role is invalid"),
  body("phone")
    .optional({ nullable: true })
    .trim()
    .matches(/^\d{10,20}$/)
    .withMessage("Phone must be 10 to 20 digits"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean")
];

const registerRequestOtpValidator = [...registrationPayloadValidators];

const registerVerifyOtpValidator = [
  body("email").trim().isEmail().withMessage("A valid email is required"),
  body("otp").isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits")
];

const changePasswordValidator = [
  body("currentPassword")
    .isLength({ min: 8 })
    .withMessage("Current password is required")
    .matches(/[a-z]/)
    .withMessage("Current password must include a lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Current password must include an uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Current password must include a number")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Current password must include a special character"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters long")
    .matches(/[a-z]/)
    .withMessage("New password must include a lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("New password must include an uppercase letter")
    .matches(/[0-9]/)
    .withMessage("New password must include a number")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("New password must include a special character")
];

module.exports = {
  registerRequestOtpValidator,
  registerVerifyOtpValidator,
  changePasswordValidator
};
