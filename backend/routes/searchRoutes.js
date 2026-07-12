const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const { globalSearchValidator } = require("../validators/searchValidators");
const { search, filters } = require("../controllers/searchController");

const router = express.Router();

router.use(authenticate);
router.use(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DISPATCHER, ROLES.FLEET_MANAGER, ROLES.ACCOUNTANT, ROLES.VIEWER, ROLES.DRIVER));

router.get("/global", globalSearchValidator, validateRequest, search);
router.get("/filters", filters);

module.exports = router;
