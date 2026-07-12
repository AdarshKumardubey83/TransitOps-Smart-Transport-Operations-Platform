const HTTP_STATUS = require("../constants/httpStatus");
const ApiError = require("../utils/ApiError");
const { query } = require("../database/mysql");
const { toExpense } = require("../models/expenseModel");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { buildListQuery } = require("../utils/queryBuilder");
const { normalizeDate } = require("../utils/dateTime");

const findExpenseById = async (id) => {
  const rows = await query(
    `SELECT e.*, v.registration_number, d.full_name AS driver_full_name, t.trip_number
     FROM expenses e
     LEFT JOIN vehicles v ON v.id = e.vehicle_id
     LEFT JOIN drivers d ON d.id = e.driver_id
     LEFT JOIN trips t ON t.id = e.trip_id
     WHERE e.id = ? LIMIT 1`,
    [id]
  );

  return rows[0] ? toExpense(rows[0]) : null;
};

const ensureLinks = async ({ vehicleId, driverId, tripId }) => {
  if (vehicleId) {
    const vehicle = await query("SELECT id FROM vehicles WHERE id = ? LIMIT 1", [vehicleId]);
    if (!vehicle[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
    }
  }

  if (driverId) {
    const driver = await query("SELECT id FROM drivers WHERE id = ? LIMIT 1", [driverId]);
    if (!driver[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Driver not found");
    }
  }

  if (tripId) {
    const trip = await query("SELECT id FROM trips WHERE id = ? LIMIT 1", [tripId]);
    if (!trip[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
    }
  }
};

const createExpense = async (payload) => {
  await ensureLinks(payload);

  const result = await query(
    `INSERT INTO expenses
     (category, vehicle_id, driver_id, trip_id, amount, expense_date, vendor, description, receipt_number)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.category,
      payload.vehicleId || null,
      payload.driverId || null,
      payload.tripId || null,
      payload.amount,
      normalizeDate(payload.expenseDate),
      payload.vendor || null,
      payload.description,
      payload.receiptNumber || null
    ]
  );

  return findExpenseById(result.insertId);
};

const listExpenses = async (queryParams) => {
  const { page, limit, offset } = parsePagination(queryParams);
  const filters = buildListQuery({
    allowedSortFields: ["created_at", "expense_date", "amount", "category"],
    defaultSortField: "expense_date",
    searchColumns: ["e.description", "e.vendor", "t.trip_number", "v.registration_number"],
    filters: {
      category: { column: "e.category" },
      vehicleId: { column: "e.vehicle_id" },
      driverId: { column: "e.driver_id" },
      tripId: { column: "e.trip_id" }
    },
    query: queryParams
  });

  const whereParts = filters.whereClause ? [filters.whereClause.replace("WHERE ", "")] : [];
  const params = [...filters.params];

  if (queryParams.startDate && queryParams.endDate) {
    whereParts.push("DATE(e.expense_date) BETWEEN ? AND ?");
    params.push(queryParams.startDate, queryParams.endDate);
  }

  const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

  const rows = await query(
    `SELECT e.*, v.registration_number, d.full_name AS driver_full_name, t.trip_number
     FROM expenses e
     LEFT JOIN vehicles v ON v.id = e.vehicle_id
     LEFT JOIN drivers d ON d.id = e.driver_id
     LEFT JOIN trips t ON t.id = e.trip_id
     ${whereClause}
     ${filters.orderClause}
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const countRows = await query(
    `SELECT COUNT(*) AS total
     FROM expenses e
     LEFT JOIN vehicles v ON v.id = e.vehicle_id
     LEFT JOIN drivers d ON d.id = e.driver_id
     LEFT JOIN trips t ON t.id = e.trip_id
     ${whereClause}`,
    params
  );

  return {
    items: rows.map(toExpense),
    meta: buildPaginationMeta(page, limit, countRows[0].total)
  };
};

const updateExpense = async (id, payload) => {
  const current = await findExpenseById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Expense not found");
  }

  await ensureLinks({
    vehicleId: payload.vehicleId ?? current.vehicleId,
    driverId: payload.driverId ?? current.driverId,
    tripId: payload.tripId ?? current.tripId
  });

  await query(
    `UPDATE expenses
     SET category = ?, vehicle_id = ?, driver_id = ?, trip_id = ?, amount = ?,
         expense_date = ?, vendor = ?, description = ?, receipt_number = ?
     WHERE id = ?`,
    [
      payload.category ?? current.category,
      payload.vehicleId ?? current.vehicleId,
      payload.driverId ?? current.driverId,
      payload.tripId ?? current.tripId,
      payload.amount ?? current.amount,
      payload.expenseDate ? normalizeDate(payload.expenseDate) : current.expenseDate,
      payload.vendor ?? current.vendor,
      payload.description ?? current.description,
      payload.receiptNumber ?? current.receiptNumber,
      id
    ]
  );

  return findExpenseById(id);
};

const deleteExpense = async (id) => {
  const current = await findExpenseById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Expense not found");
  }

  await query("DELETE FROM expenses WHERE id = ?", [id]);
};

module.exports = {
  findExpenseById,
  createExpense,
  listExpenses,
  updateExpense,
  deleteExpense
};
