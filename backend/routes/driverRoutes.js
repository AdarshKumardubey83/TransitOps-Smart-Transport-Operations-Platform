const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const {
  driverBodyValidator,
  driverUpdateValidator,
  driverListValidator,
  driverIdValidator
} = require("../validators/driverValidators");
const {
  postDriver,
  getDrivers,
  getDriver,
  patchDriver,
  removeDriver
} = require("../controllers/driverController");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER), driverBodyValidator, validateRequest, postDriver)
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER), driverListValidator, validateRequest, getDrivers);

router
  .route("/:id")
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER), driverIdValidator, validateRequest, getDriver)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER), driverUpdateValidator, validateRequest, patchDriver)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER), driverIdValidator, validateRequest, removeDriver);

module.exports = router;
