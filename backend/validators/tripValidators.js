const { body, idParamValidator, paginationValidators, query } = require("./commonValidators");
const { TRIP_STATUS } = require("../constants/statuses");

const tripBodyValidator = [
  body("tripNumber").optional().trim().notEmpty().withMessage("tripNumber cannot be empty"),
  body("vehicleId").isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  body("driverId").isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  body("origin").trim().notEmpty().withMessage("origin is required"),
  body("destination").trim().notEmpty().withMessage("destination is required"),
  body("cargoType").trim().notEmpty().withMessage("cargoType is required"),
  body("cargoWeightKg").isFloat({ gt: 0 }).withMessage("cargoWeightKg must be greater than zero"),
  body("distanceKm").isFloat({ gt: 0 }).withMessage("distanceKm must be greater than zero"),
  body("scheduledStart").isISO8601().withMessage("scheduledStart must be a valid date"),
  body("scheduledEnd").isISO8601().withMessage("scheduledEnd must be a valid date"),
  body("status").optional().isIn(Object.values(TRIP_STATUS)).withMessage("status is invalid"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

const tripUpdateValidator = [
  ...idParamValidator,
  body("vehicleId").optional().isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  body("driverId").optional().isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  body("origin").optional().trim().notEmpty().withMessage("origin cannot be empty"),
  body("destination").optional().trim().notEmpty().withMessage("destination cannot be empty"),
  body("cargoType").optional().trim().notEmpty().withMessage("cargoType cannot be empty"),
  body("cargoWeightKg").optional().isFloat({ gt: 0 }).withMessage("cargoWeightKg must be greater than zero"),
  body("distanceKm").optional().isFloat({ gt: 0 }).withMessage("distanceKm must be greater than zero"),
  body("scheduledStart").optional().isISO8601().withMessage("scheduledStart must be a valid date"),
  body("scheduledEnd").optional().isISO8601().withMessage("scheduledEnd must be a valid date"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

const tripListValidator = [
  ...paginationValidators,
  query("vehicleId").optional().isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  query("driverId").optional().isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  query("status").optional().isIn(Object.values(TRIP_STATUS)).withMessage("status is invalid"),
  query("startDate").optional().isISO8601().withMessage("startDate must be a valid date"),
  query("endDate").optional().isISO8601().withMessage("endDate must be a valid date")
];

const tripCompleteValidator = [
  ...idParamValidator,
  body("actualEnd").optional().isISO8601().withMessage("actualEnd must be a valid date"),
  body("notes").optional({ nullable: true }).isString().withMessage("notes must be a string")
];

const tripCancelValidator = [
  ...idParamValidator,
  body("reason").trim().notEmpty().withMessage("Cancellation reason is required")
];

module.exports = {
  tripBodyValidator,
  tripUpdateValidator,
  tripListValidator,
  tripIdValidator: idParamValidator,
  tripCompleteValidator,
  tripCancelValidator
};
