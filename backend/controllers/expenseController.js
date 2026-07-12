const HTTP_STATUS = require("../constants/httpStatus");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const ApiError = require("../utils/ApiError");
const {
  createExpense,
  listExpenses,
  findExpenseById,
  updateExpense,
  deleteExpense
} = require("../services/expenseService");

const postExpense = asyncHandler(async (req, res) => {
  const expense = await createExpense(req.body);
  return sendSuccess(res, HTTP_STATUS.CREATED, "Expense created successfully", expense);
});

const getExpenses = asyncHandler(async (req, res) => {
  const result = await listExpenses(req.query);
  return sendSuccess(res, HTTP_STATUS.OK, "Expenses fetched successfully", result.items, result.meta);
});

const getExpense = asyncHandler(async (req, res) => {
  const expense = await findExpenseById(req.params.id);

  if (!expense) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Expense not found");
  }

  return sendSuccess(res, HTTP_STATUS.OK, "Expense fetched successfully", expense);
});

const patchExpense = asyncHandler(async (req, res) => {
  const expense = await updateExpense(req.params.id, req.body);
  return sendSuccess(res, HTTP_STATUS.OK, "Expense updated successfully", expense);
});

const removeExpense = asyncHandler(async (req, res) => {
  await deleteExpense(req.params.id);
  return sendSuccess(res, HTTP_STATUS.OK, "Expense deleted successfully");
});

module.exports = {
  postExpense,
  getExpenses,
  getExpense,
  patchExpense,
  removeExpense
};
