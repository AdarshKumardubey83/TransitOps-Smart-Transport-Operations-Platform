const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const {
  createFuelLog,
  listFuelLogs,
  findFuelLogById,
  updateFuelLog,
  deleteFuelLog
} = require("../services/fuelLogService");

const postFuelLog = asyncHandler(async (req, res) => {
  const fuelLog = await createFuelLog(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, "Fuel log created successfully", fuelLog);
});

const getFuelLogs = asyncHandler(async (req, res) => {
  const result = await listFuelLogs(req.query);
  return sendSuccess(res, HTTP_STATUS.OK, "Fuel logs fetched successfully", result.items, result.meta);
});

const getFuelLog = asyncHandler(async (req, res) => {
  const fuelLog = await findFuelLogById(req.params.id);

  if (!fuelLog) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Fuel log not found");
  }

  return sendSuccess(res, HTTP_STATUS.OK, "Fuel log fetched successfully", fuelLog);
});

const patchFuelLog = asyncHandler(async (req, res) => {
  const fuelLog = await updateFuelLog(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Fuel log updated successfully", fuelLog);
});

const removeFuelLog = asyncHandler(async (req, res) => {
  await deleteFuelLog(req.params.id);
  return sendSuccess(res, HTTP_STATUS.OK, "Fuel log deleted successfully");
});

module.exports = {
  postFuelLog,
  getFuelLogs,
  getFuelLog,
  patchFuelLog,
  removeFuelLog
};
