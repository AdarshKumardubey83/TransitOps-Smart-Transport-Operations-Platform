const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const { listUsers, findUserById, updateUser } = require("../services/userService");

const getUsers = asyncHandler(async (req, res) => {
  const result = await listUsers(req.query);
  return sendSuccess(res, HTTP_STATUS.OK, "Users fetched successfully", result.items, result.meta);
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await findUserById(req.params.id);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
  }

  return sendSuccess(res, HTTP_STATUS.OK, "User fetched successfully", {
    ...user,
    passwordHash: undefined
  });
});

const patchUser = asyncHandler(async (req, res) => {
  const user = await updateUser(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "User updated successfully", user);
});

module.exports = {
  getUsers,
  getUserById,
  patchUser
};
