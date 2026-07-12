const { body, idParamValidator, paginationValidators, query } = require("./commonValidators");
const { EXPENSE_CATEGORY } = require("../constants/statuses");

const expenseBodyValidator = [
  body("category").isIn(Object.values(EXPENSE_CATEGORY)).withMessage("category is invalid"),
  body("vehicleId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  body("driverId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  body("tripId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("tripId must be a positive integer"),
  body("amount").isFloat({ gt: 0 }).withMessage("amount must be greater than zero"),
  body("expenseDate").isISO8601().withMessage("expenseDate must be a valid date"),
  body("vendor").optional({ nullable: true }).isString().withMessage("vendor must be a string"),
  body("description").trim().notEmpty().withMessage("description is required"),
  body("receiptNumber").optional({ nullable: true }).isString().withMessage("receiptNumber must be a string")
];

const expenseUpdateValidator = [
  ...idParamValidator,
  body("category").optional().isIn(Object.values(EXPENSE_CATEGORY)).withMessage("category is invalid"),
  body("vehicleId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  body("driverId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  body("tripId").optional({ nullable: true }).isInt({ min: 1 }).withMessage("tripId must be a positive integer"),
  body("amount").optional().isFloat({ gt: 0 }).withMessage("amount must be greater than zero"),
  body("expenseDate").optional().isISO8601().withMessage("expenseDate must be a valid date"),
  body("vendor").optional({ nullable: true }).isString().withMessage("vendor must be a string"),
  body("description").optional().trim().notEmpty().withMessage("description cannot be empty"),
  body("receiptNumber").optional({ nullable: true }).isString().withMessage("receiptNumber must be a string")
];

const expenseListValidator = [
  ...paginationValidators,
  query("vehicleId").optional().isInt({ min: 1 }).withMessage("vehicleId must be a positive integer"),
  query("driverId").optional().isInt({ min: 1 }).withMessage("driverId must be a positive integer"),
  query("tripId").optional().isInt({ min: 1 }).withMessage("tripId must be a positive integer"),
  query("startDate").optional().isISO8601().withMessage("startDate must be a valid date"),
  query("endDate").optional().isISO8601().withMessage("endDate must be a valid date"),
  query("category").optional().isIn(Object.values(EXPENSE_CATEGORY)).withMessage("category is invalid")
];

module.exports = {
  expenseBodyValidator,
  expenseUpdateValidator,
  expenseListValidator,
  expenseIdValidator: idParamValidator
};
