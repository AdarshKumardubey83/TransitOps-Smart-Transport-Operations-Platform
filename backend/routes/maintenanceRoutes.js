const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const {
  maintenanceBodyValidator,
  maintenanceUpdateValidator,
  maintenanceListValidator,
  maintenanceIdValidator,
  closeMaintenanceValidator
} = require("../validators/maintenanceValidators");
const {
  postMaintenance,
  getMaintenanceRecords,
  getMaintenanceRecord,
  patchMaintenance,
  postCloseMaintenance
} = require("../controllers/maintenanceController");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MAINTENANCE_MANAGER, ROLES.FLEET_MANAGER), maintenanceBodyValidator, validateRequest, postMaintenance)
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MAINTENANCE_MANAGER, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER), maintenanceListValidator, validateRequest, getMaintenanceRecords);

router.post("/:id/close", authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MAINTENANCE_MANAGER), closeMaintenanceValidator, validateRequest, postCloseMaintenance);

router
  .route("/:id")
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MAINTENANCE_MANAGER, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER), maintenanceIdValidator, validateRequest, getMaintenanceRecord)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MAINTENANCE_MANAGER), maintenanceUpdateValidator, validateRequest, patchMaintenance);

module.exports = router;
