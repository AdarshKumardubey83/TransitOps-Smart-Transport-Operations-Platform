const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const {
  createTrip,
  listTrips,
  findTripById,
  updateTrip,
  dispatchTrip,
  completeTrip,
  cancelTrip,
  deleteTrip
} = require("../services/tripService");

const postTrip = asyncHandler(async (req, res) => {
  const trip = await createTrip(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, "Trip created successfully", trip);
});

const getTrips = asyncHandler(async (req, res) => {
  const result = await listTrips(req.query);
  return sendSuccess(res, HTTP_STATUS.OK, "Trips fetched successfully", result.items, result.meta);
});

const getTrip = asyncHandler(async (req, res) => {
  const trip = await findTripById(req.params.id);

  if (!trip) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
  }

  return sendSuccess(res, HTTP_STATUS.OK, "Trip fetched successfully", trip);
});

const patchTrip = asyncHandler(async (req, res) => {
  const trip = await updateTrip(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Trip updated successfully", trip);
});

const postDispatchTrip = asyncHandler(async (req, res) => {
  const trip = await dispatchTrip(req.params.id);
  return sendSuccess(res, HTTP_STATUS.OK, "Trip dispatched successfully", trip);
});

const postCompleteTrip = asyncHandler(async (req, res) => {
  const trip = await completeTrip(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Trip completed successfully", trip);
});

const postCancelTrip = asyncHandler(async (req, res) => {
  const trip = await cancelTrip(req.params.id, req.body.reason);
  return sendSuccess(res, HTTP_STATUS.OK, "Trip cancelled successfully", trip);
});

const removeTrip = asyncHandler(async (req, res) => {
  await deleteTrip(req.params.id);
  return sendSuccess(res, HTTP_STATUS.OK, "Trip deleted successfully");
});

module.exports = {
  postTrip,
  getTrips,
  getTrip,
  patchTrip,
  postDispatchTrip,
  postCompleteTrip,
  postCancelTrip,
  removeTrip
};
