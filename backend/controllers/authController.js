const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { createUser, loginUser, changePassword } = require("../services/userService");
const { requestRegistrationOtp, verifyRegistrationOtp } = require("../services/registrationService");

const register = asyncHandler(async (req, res) => {
  const user = await createUser(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, "User registered successfully", user);
});

const requestRegisterOtp = asyncHandler(async (req, res) => {
  const result = await requestRegistrationOtp(req.body);
  return sendSuccess(res, HTTP_STATUS.OK, result.message, result);
});

const verifyRegisterOtp = asyncHandler(async (req, res) => {
  const result = await verifyRegistrationOtp(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, result.message, result);
});

const login = asyncHandler(async (req, res) => {
  const authResult = await loginUser(req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Login successful", authResult);
});

const getProfile = asyncHandler(async (req, res) =>
  sendSuccess(res, HTTP_STATUS.OK, "Authenticated user fetched successfully", req.user)
);

const updatePassword = asyncHandler(async (req, res) => {
  await changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
  return sendSuccess(res, HTTP_STATUS.OK, "Password updated successfully");
});

module.exports = {
  register,
  requestRegisterOtp,
  verifyRegisterOtp,
  login,
  getProfile,
  updatePassword
};
