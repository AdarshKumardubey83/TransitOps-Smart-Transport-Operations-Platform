const { body, idParamValidator, paginationValidators, query } = require("./commonValidators");

const fuelLogBodyValidator = [
  body("vehicleId").isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  body("driverId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  body("tripId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("tripId must be a positive integer"),
  body("fuelVolumeLiters").isFloat({ gt: 0 }).withMessage("fuelVolumeLiters must be greater than zero"),
  body("cost").isFloat({ gt: 0 }).withMessage("cost must be greater than zero"),
  body("odometerKm").isFloat({ min: 0 }).withMessage("odometerKm must be zero or more"),
  body("filledAt").isISO8601().withMessage("filledAt must be a valid date"),
  body("stationName").optional({ nullable: true }).isString().withMessage("stationName must be a string"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

const fuelLogUpdateValidator = [
  ...idParamValidator,
  body("vehicleId").optional().isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  body("driverId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  body("tripId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("tripId must be a positive integer"),
  body("fuelVolumeLiters").optional().isFloat({ gt: 0 }).withMessage("fuelVolumeLiters must be greater than zero"),
  body("cost").optional().isFloat({ gt: 0 }).withMessage("cost must be greater than zero"),
  body("odometerKm").optional().isFloat({ min: 0 }).withMessage("odometerKm must be zero or more"),
  body("filledAt").optional().isISO8601().withMessage("filledAt must be a valid date"),
  body("stationName").optional({ nullable: true }).isString().withMessage("stationName must be a string"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

const fuelLogListValidator = [
  ...paginationValidators,
  query("vehicleId").optional().isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  query("driverId").optional().isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  query("tripId").optional().isInt({ min: 1 }).withMessage("tripId must be a positive integer"),
  query("startDate").optional().isISO8601().withMessage("startDate must be a valid date"),
  query("endDate").optional().isISO8601().withMessage("endDate must be a valid date")
];

module.exports = {
  fuelLogBodyValidator,
  fuelLogUpdateValidator,
  fuelLogListValidator,
  fuelLogIdValidator: idParamValidator
};
