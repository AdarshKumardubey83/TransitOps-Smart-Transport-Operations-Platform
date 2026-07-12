const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const {
  createVehicle,
  listVehicles,
  findVehicleById,
  updateVehicle,
  deleteVehicle
} = require("../services/vehicleService");

const postVehicle = asyncHandler(async (req, res) => {
  const vehicle = await createVehicle(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, "Vehicle created successfully", vehicle);
});

const getVehicles = asyncHandler(async (req, res) => {
  const result = await listVehicles(req.query);
  return sendSuccess(res, HTTP_STATUS.OK, "Vehicles fetched successfully", result.items, result.meta);
});

const getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await findVehicleById(req.params.id);

  if (!vehicle) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
  }

  return sendSuccess(res, HTTP_STATUS.OK, "Vehicle fetched successfully", vehicle);
});

const patchVehicle = asyncHandler(async (req, res) => {
  const vehicle = await updateVehicle(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Vehicle updated successfully", vehicle);
});

const removeVehicle = asyncHandler(async (req, res) => {
  await deleteVehicle(req.params.id);
  return sendSuccess(res, HTTP_STATUS.OK, "Vehicle archived successfully");
});

module.exports = {
  postVehicle,
  getVehicles,
  getVehicle,
  patchVehicle,
  removeVehicle
};
