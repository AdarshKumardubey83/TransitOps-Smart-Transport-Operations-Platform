const express = require("express");
const validateRequest = require("../middleware/validateRequest");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const { ROLES } = require("../constants/roles");
const { loginValidator } = require("../validators/commonValidators");
const {
	registerRequestOtpValidator,
	registerVerifyOtpValidator,
	changePasswordValidator
} = require("../validators/authValidators");
const {
	register,
	requestRegisterOtp,
	verifyRegisterOtp,
	login,
	getProfile,
	updatePassword
} = require("../controllers/authController");

const router = express.Router();

router.post("/login", loginValidator, validateRequest, login);
router.post("/register", registerRequestOtpValidator, validateRequest, requestRegisterOtp);
router.post("/register/verify", registerVerifyOtpValidator, validateRequest, verifyRegisterOtp);
router.get("/me", authenticate, getProfile);
router.patch("/change-password", authenticate, changePasswordValidator, validateRequest, updatePassword);

module.exports = router;
