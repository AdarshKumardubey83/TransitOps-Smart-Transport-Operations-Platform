const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../constants/roles");
const {
  summary,
  fleetUtilization,
  fuelEfficiency,
  vehicleRoi
} = require("../controllers/dashboardController");

const router = express.Router();

router.use(authenticate);
router.use(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.ACCOUNTANT, ROLES.VIEWER, ROLES.DRIVER));

router.get("/summary", summary);
router.get("/fleet-utilization", fleetUtilization);
router.get("/fuel-efficiency", fuelEfficiency);
router.get("/vehicle-roi", vehicleRoi);

module.exports = router;
