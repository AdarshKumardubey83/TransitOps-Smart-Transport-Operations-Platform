const { body, idParamValidator, paginationValidators } = require("./commonValidators");
const { MAINTENANCE_STATUS, MAINTENANCE_TYPE } = require("../constants/statuses");

const maintenanceBodyValidator = [
  body("vehicleId").isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  body("type").isIn(Object.values(MAINTENANCE_TYPE)).withMessage("type is invalid"),
  body("issue").trim().notEmpty().withMessage("issue is required"),
  body("status").optional().isIn(Object.values(MAINTENANCE_STATUS)).withMessage("status is invalid"),
  body("cost").optional().isFloat({ min: 0 }).withMessage("cost must be zero or more"),
  body("vendor").optional({ nullable: true }).isString().withMessage("vendor must be a string"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

const maintenanceUpdateValidator = [
  ...idParamValidator,
  body("type").optional().isIn(Object.values(MAINTENANCE_TYPE)).withMessage("type is invalid"),
  body("issue").optional().trim().notEmpty().withMessage("issue cannot be empty"),
  body("status").optional().isIn(Object.values(MAINTENANCE_STATUS)).withMessage("status is invalid"),
  body("cost").optional().isFloat({ min: 0 }).withMessage("cost must be zero or more"),
  body("vendor").optional({ nullable: true }).isString().withMessage("vendor must be a string"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

const closeMaintenanceValidator = [
  ...idParamValidator,
  body("closedAt").optional().isISO8601().withMessage("closedAt must be a valid date"),
  body("cost").optional().isFloat({ min: 0 }).withMessage("cost must be zero or more"),
  body("vendor").optional({ nullable: true }).isString().withMessage("vendor must be a string"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

module.exports = {
  maintenanceBodyValidator,
  maintenanceUpdateValidator,
  maintenanceListValidator: paginationValidators,
  maintenanceIdValidator: idParamValidator,
  closeMaintenanceValidator
};
