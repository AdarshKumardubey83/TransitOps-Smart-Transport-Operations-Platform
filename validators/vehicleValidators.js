const { body, idParamValidator, paginationValidators } = require("./commonValidators");
const { VEHICLE_STATUS } = require("../constants/statuses");

const vehicleBodyValidator = [
  body("registrationNumber").trim().notEmpty().withMessage("registrationNumber is required"),
  body("type").trim().notEmpty().withMessage("type is required"),
  body("make").trim().notEmpty().withMessage("make is required"),
  body("model").trim().notEmpty().withMessage("model is required"),
  body("manufactureYear").isInt({ min: 1980, max: 2100 }).withMessage("manufactureYear is invalid"),
  body("capacityKg").isFloat({ gt: 0 }).withMessage("capacityKg must be greater than zero"),
  body("fuelType").trim().notEmpty().withMessage("fuelType is required"),
  body("status").optional().isIn(Object.values(VEHICLE_STATUS)).withMessage("status is invalid"),
  body("odometerKm").optional().isFloat({ min: 0 }).withMessage("odometerKm must be zero or more"),
  body("assignedDepot").optional({ nullable: true }).isString().withMessage("assignedDepot must be a string"),
  body("insuranceExpiry").optional({ nullable: true }).isISO8601().withMessage("insuranceExpiry must be a valid date"),
  body("permitExpiry").optional({ nullable: true }).isISO8601().withMessage("permitExpiry must be a valid date"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean")
];

const vehicleUpdateValidator = [
  ...idParamValidator,
  body("registrationNumber").optional().trim().notEmpty().withMessage("registrationNumber cannot be empty"),
  body("type").optional().trim().notEmpty().withMessage("type cannot be empty"),
  body("make").optional().trim().notEmpty().withMessage("make cannot be empty"),
  body("model").optional().trim().notEmpty().withMessage("model cannot be empty"),
  body("manufactureYear").optional().isInt({ min: 1980, max: 2100 }).withMessage("manufactureYear is invalid"),
  body("capacityKg").optional().isFloat({ gt: 0 }).withMessage("capacityKg must be greater than zero"),
  body("fuelType").optional().trim().notEmpty().withMessage("fuelType cannot be empty"),
  body("status").optional().isIn(Object.values(VEHICLE_STATUS)).withMessage("status is invalid"),
  body("odometerKm").optional().isFloat({ min: 0 }).withMessage("odometerKm must be zero or more"),
  body("assignedDepot").optional({ nullable: true }).isString().withMessage("assignedDepot must be a string"),
  body("insuranceExpiry").optional({ nullable: true }).isISO8601().withMessage("insuranceExpiry must be a valid date"),
  body("permitExpiry").optional({ nullable: true }).isISO8601().withMessage("permitExpiry must be a valid date"),
  body("isActive").optional().isBoolean().withMessage("isActive must be boolean")
];

module.exports = {
  vehicleBodyValidator,
  vehicleUpdateValidator,
  vehicleListValidator: paginationValidators,
  vehicleIdValidator: idParamValidator
};
