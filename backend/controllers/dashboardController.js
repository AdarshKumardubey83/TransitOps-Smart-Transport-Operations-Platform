const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const {
  getDashboardSummary,
  getFleetUtilization,
  getFuelEfficiency,
  getVehicleRoi
} = require("../services/dashboardService");

const summary = asyncHandler(async (req, res) =>
  sendSuccess(res, HTTP_STATUS.OK, "Dashboard summary fetched successfully", await getDashboardSummary())
);

const fleetUtilization = asyncHandler(async (req, res) =>
  sendSuccess(res, HTTP_STATUS.OK, "Fleet utilization fetched successfully", await getFleetUtilization())
);

const fuelEfficiency = asyncHandler(async (req, res) =>
  sendSuccess(res, HTTP_STATUS.OK, "Fuel efficiency fetched successfully", await getFuelEfficiency())
);

const vehicleRoi = asyncHandler(async (req, res) =>
  sendSuccess(res, HTTP_STATUS.OK, "Vehicle ROI fetched successfully", await getVehicleRoi())
);

module.exports = {
  summary,
  fleetUtilization,
  fuelEfficiency,
  vehicleRoi
};
