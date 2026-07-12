const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const {
  fuelLogBodyValidator,
  fuelLogUpdateValidator,
  fuelLogListValidator,
  fuelLogIdValidator
} = require("../validators/fuelLogValidators");
const {
  postFuelLog,
  getFuelLogs,
  getFuelLog,
  patchFuelLog,
  removeFuelLog
} = require("../controllers/fuelLogController");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER), fuelLogBodyValidator, validateRequest, postFuelLog)
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER), fuelLogListValidator, validateRequest, getFuelLogs);

router
  .route("/:id")
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER), fuelLogIdValidator, validateRequest, getFuelLog)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER), fuelLogUpdateValidator, validateRequest, patchFuelLog)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ACCOUNTANT, ROLES.FLEET_MANAGER), fuelLogIdValidator, validateRequest, removeFuelLog);

module.exports = router;
