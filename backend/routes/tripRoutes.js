const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const {
  tripBodyValidator,
  tripUpdateValidator,
  tripListValidator,
  tripIdValidator,
  tripCompleteValidator,
  tripCancelValidator
} = require("../validators/tripValidators");
const {
  postTrip,
  getTrips,
  getTrip,
  patchTrip,
  postDispatchTrip,
  postCompleteTrip,
  postCancelTrip,
  removeTrip
} = require("../controllers/tripController");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER, ROLES.FLEET_MANAGER), tripBodyValidator, validateRequest, postTrip)
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER), tripListValidator, validateRequest, getTrips);

router.post("/:id/dispatch", authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER), tripIdValidator, validateRequest, postDispatchTrip);
router.post("/:id/complete", authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER), tripCompleteValidator, validateRequest, postCompleteTrip);
router.post("/:id/cancel", authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER), tripCancelValidator, validateRequest, postCancelTrip);

router
  .route("/:id")
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER, ROLES.FLEET_MANAGER, ROLES.VIEWER, ROLES.DRIVER), tripIdValidator, validateRequest, getTrip)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER), tripUpdateValidator, validateRequest, patchTrip)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER), tripIdValidator, validateRequest, removeTrip);

module.exports = router;
