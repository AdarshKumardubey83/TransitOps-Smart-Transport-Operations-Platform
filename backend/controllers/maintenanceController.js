const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const {
  openMaintenance,
  listMaintenance,
  findMaintenanceById,
  updateMaintenance,
  closeMaintenance
} = require("../services/maintenanceService");

const postMaintenance = asyncHandler(async (req, res) => {
  const maintenance = await openMaintenance(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, "Maintenance created successfully", maintenance);
});

const getMaintenanceRecords = asyncHandler(async (req, res) => {
  const result = await listMaintenance(req.query);
  return sendSuccess(res, HTTP_STATUS.OK, "Maintenance records fetched successfully", result.items, result.meta);
});

const getMaintenanceRecord = asyncHandler(async (req, res) => {
  const maintenance = await findMaintenanceById(req.params.id);

  if (!maintenance) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Maintenance record not found");
  }

  return sendSuccess(res, HTTP_STATUS.OK, "Maintenance record fetched successfully", maintenance);
});

const patchMaintenance = asyncHandler(async (req, res) => {
  const maintenance = await updateMaintenance(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Maintenance record updated successfully", maintenance);
});

const postCloseMaintenance = asyncHandler(async (req, res) => {
  const maintenance = await closeMaintenance(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Maintenance closed successfully", maintenance);
});

module.exports = {
  postMaintenance,
  getMaintenanceRecords,
  getMaintenanceRecord,
  patchMaintenance,
  postCloseMaintenance
};
