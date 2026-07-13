const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const {
  expenseBodyValidator,
  expenseUpdateValidator,
  expenseListValidator,
  expenseIdValidator
} = require("../validators/expenseValidators");
const {
  postExpense,
  getExpenses,
  getExpense,
  patchExpense,
  removeExpense
} = require("../controllers/expenseController");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER), expenseBodyValidator, validateRequest, postExpense)
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.VIEWER, ROLES.DRIVER), expenseListValidator, validateRequest, getExpenses);

router
  .route("/:id")
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.VIEWER, ROLES.DRIVER), expenseIdValidator, validateRequest, getExpense)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT), expenseUpdateValidator, validateRequest, patchExpense)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT), expenseIdValidator, validateRequest, removeExpense);

module.exports = router;
