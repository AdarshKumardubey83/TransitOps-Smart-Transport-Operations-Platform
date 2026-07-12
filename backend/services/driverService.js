const HTTP_STATUS = require("../constants/httpStatus");
const { DRIVER_STATUS } = require("../constants/statuses");
const ApiError = require("../utils/ApiError");
const { query } = require("../database/mysql");
const { toDriver } = require("../models/driverModel");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { buildListQuery } = require("../utils/queryBuilder");

const findDriverById = async (id) => {
  const rows = await query("SELECT * FROM drivers WHERE id = ? LIMIT 1", [id]);
  return rows[0] ? toDriver(rows[0]) : null;
};

const createDriver = async (payload) => {
  const duplicateEmployee = await query("SELECT id FROM drivers WHERE employee_id = ? LIMIT 1", [
    payload.employeeId
  ]);
  const duplicateLicense = await query("SELECT id FROM drivers WHERE license_number = ? LIMIT 1", [
    payload.licenseNumber
  ]);

  if (duplicateEmployee.length > 0) {
    throw new ApiError(HTTP_STATUS.CONFLICT, "Driver employee ID must be unique");
  }

  if (duplicateLicense.length > 0) {
    throw new ApiError(HTTP_STATUS.CONFLICT, "Driver license number must be unique");
  }

  const result = await query(
    `INSERT INTO drivers
     (full_name, employee_id, phone, license_number, license_expiry, status, address, date_of_joining, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.fullName,
      payload.employeeId,
      payload.phone,
      payload.licenseNumber,
      payload.licenseExpiry,
      payload.status || DRIVER_STATUS.AVAILABLE,
      payload.address || null,
      payload.dateOfJoining || null,
      payload.isActive ?? true
    ]
  );

  return findDriverById(result.insertId);
};

const listDrivers = async (queryParams) => {
  const { page, limit, offset } = parsePagination(queryParams);
  const { whereClause, params, orderClause } = buildListQuery({
    allowedSortFields: ["created_at", "full_name", "employee_id", "license_expiry", "status"],
    defaultSortField: "created_at",
    searchColumns: ["full_name", "employee_id", "license_number", "phone"],
    filters: {
      status: { column: "status" },
      isActive: { column: "is_active" }
    },
    query: queryParams
  });

  const rows = await query(
    `SELECT * FROM drivers ${whereClause} ${orderClause} LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const countRows = await query(`SELECT COUNT(*) AS total FROM drivers ${whereClause}`, params);

  return {
    items: rows.map(toDriver),
    meta: buildPaginationMeta(page, limit, countRows[0].total)
  };
};

const updateDriver = async (id, payload) => {
  const current = await findDriverById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Driver not found");
  }

  if (payload.employeeId && payload.employeeId !== current.employeeId) {
    const duplicateEmployee = await query(
      "SELECT id FROM drivers WHERE employee_id = ? AND id <> ? LIMIT 1",
      [payload.employeeId, id]
    );

    if (duplicateEmployee.length > 0) {
      throw new ApiError(HTTP_STATUS.CONFLICT, "Driver employee ID must be unique");
    }
  }

  if (payload.licenseNumber && payload.licenseNumber !== current.licenseNumber) {
    const duplicateLicense = await query(
      "SELECT id FROM drivers WHERE license_number = ? AND id <> ? LIMIT 1",
      [payload.licenseNumber, id]
    );

    if (duplicateLicense.length > 0) {
      throw new ApiError(HTTP_STATUS.CONFLICT, "Driver license number must be unique");
    }
  }

  await query(
    `UPDATE drivers
     SET full_name = ?, employee_id = ?, phone = ?, license_number = ?, license_expiry = ?,
         status = ?, address = ?, date_of_joining = ?, is_active = ?
     WHERE id = ?`,
    [
      payload.fullName ?? current.fullName,
      payload.employeeId ?? current.employeeId,
      payload.phone ?? current.phone,
      payload.licenseNumber ?? current.licenseNumber,
      payload.licenseExpiry ?? current.licenseExpiry,
      payload.status ?? current.status,
      payload.address ?? current.address,
      payload.dateOfJoining ?? current.dateOfJoining,
      payload.isActive ?? current.isActive,
      id
    ]
  );

  return findDriverById(id);
};

const deleteDriver = async (id) => {
  const driver = await findDriverById(id);

  if (!driver) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Driver not found");
  }

  if (driver.status === DRIVER_STATUS.ON_TRIP) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Drivers on trip cannot be deleted");
  }

  await query("UPDATE drivers SET is_active = FALSE WHERE id = ?", [id]);
};

module.exports = {
  findDriverById,
  createDriver,
  listDrivers,
  updateDriver,
  deleteDriver
};
