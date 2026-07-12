const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const { globalSearch, getFilterOptions } = require("../services/searchService");

const search = asyncHandler(async (req, res) =>
  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Search results fetched successfully",
    await globalSearch(req.query.term)
  )
);

const filters = asyncHandler(async (req, res) =>
  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Filter options fetched successfully",
    await getFilterOptions()
  )
);

module.exports = {
  search,
  filters
};
