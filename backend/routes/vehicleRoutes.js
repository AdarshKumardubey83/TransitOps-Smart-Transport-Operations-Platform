const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const {
  vehicleBodyValidator,
  vehicleUpdateValidator,
  vehicleListValidator,
  vehicleIdValidator
} = require("../validators/vehicleValidators");
const {
  postVehicle,
  getVehicles,
  getVehicle,
  patchVehicle,
  removeVehicle
} = require("../controllers/vehicleController");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER), vehicleBodyValidator, validateRequest, postVehicle)
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER), vehicleListValidator, validateRequest, getVehicles);

router
  .route("/:id")
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.DISPATCHER, ROLES.VIEWER, ROLES.DRIVER), vehicleIdValidator, validateRequest, getVehicle)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER), vehicleUpdateValidator, validateRequest, patchVehicle)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER), vehicleIdValidator, validateRequest, removeVehicle);

module.exports = router;
