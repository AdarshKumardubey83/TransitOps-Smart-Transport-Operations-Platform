const express = require("express");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const validateRequest = require("../middleware/validateRequest");
const { ROLES } = require("../constants/roles");
const { listUsersValidator, updateUserValidator } = require("../validators/userValidators");
const { idParamValidator } = require("../validators/commonValidators");
const { getUsers, getUserById, patchUser } = require("../controllers/userController");

const router = express.Router();

router.use(authenticate);
router.use(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN));

router.get("/", listUsersValidator, validateRequest, getUsers);
router.get("/:id", idParamValidator, validateRequest, getUserById);
router.patch("/:id", updateUserValidator, validateRequest, patchUser);

module.exports = router;
