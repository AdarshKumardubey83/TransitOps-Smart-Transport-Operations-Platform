const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const {
  createDriver,
  listDrivers,
  findDriverById,
  updateDriver,
  deleteDriver
} = require("../services/driverService");

const postDriver = asyncHandler(async (req, res) => {
  const driver = await createDriver(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, "Driver created successfully", driver);
});

const getDrivers = asyncHandler(async (req, res) => {
  const result = await listDrivers(req.query);
  return sendSuccess(res, HTTP_STATUS.OK, "Drivers fetched successfully", result.items, result.meta);
});

const getDriver = asyncHandler(async (req, res) => {
  const driver = await findDriverById(req.params.id);

  if (!driver) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Driver not found");
  }

  return sendSuccess(res, HTTP_STATUS.OK, "Driver fetched successfully", driver);
});

const patchDriver = asyncHandler(async (req, res) => {
  const driver = await updateDriver(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Driver updated successfully", driver);
});

const removeDriver = asyncHandler(async (req, res) => {
  await deleteDriver(req.params.id);
  return sendSuccess(res, HTTP_STATUS.OK, "Driver archived successfully");
});

module.exports = {
  postDriver,
  getDrivers,
  getDriver,
  patchDriver,
  removeDriver
};
