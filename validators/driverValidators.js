const { body, idParamValidator, paginationValidators } = require("./commonValidators");
const { DRIVER_STATUS } = require("../constants/statuses");

const driverBodyValidator = [
  body("fullName").trim().notEmpty().withMessage("fullName is required"),
  body("employeeId").trim().notEmpty().withMessage("employeeId is required"),
  body("phone").isLength({ min: 10, max: 20 }).withMessage("phone is invalid"),
  body("licenseNumber").trim().notEmpty().withMessage("licenseNumber is required"),
  body("licenseExpiry").isISO8601().withMessage("licenseExpiry must be a valid date"),
  body("status").optional().isIn(Object.values(DRIVER_STATUS)).withMessage("status is invalid"),
  body("address").optional({ nullable: true }).isString().withMessage("address must be a string"),
  body("dateOfJoining").optional({ nullable: true }).isISO8601().withMessage("dateOfJoining must be a valid date"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean")
];

const driverUpdateValidator = [
  ...idParamValidator,
  body("fullName").optional().trim().notEmpty().withMessage("fullName cannot be empty"),
  body("employeeId").optional().trim().notEmpty().withMessage("employeeId cannot be empty"),
  body("phone").optional().isLength({ min: 10, max: 20 }).withMessage("phone is invalid"),
  body("licenseNumber").optional().trim().notEmpty().withMessage("licenseNumber cannot be empty"),
  body("licenseExpiry").optional().isISO8601().withMessage("licenseExpiry must be a valid date"),
  body("status").optional().isIn(Object.values(DRIVER_STATUS)).withMessage("status is invalid"),
  body("address").optional({ nullable: true }).isString().withMessage("address must be a string"),
  body("dateOfJoining").optional({ nullable: true }).isISO8601().withMessage("dateOfJoining must be a valid date"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean")
];

module.exports = {
  driverBodyValidator,
  driverUpdateValidator,
  driverListValidator: paginationValidators,
  driverIdValidator: idParamValidator
};
