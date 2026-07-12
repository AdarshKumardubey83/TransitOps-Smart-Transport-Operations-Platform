const HTTP_STATUS = require("../constants/httpStatus");
const { VEHICLE_STATUS, MAINTENANCE_STATUS } = require("../constants/statuses");
const ApiError = require("../utils/ApiError");
const { query } = require("../database/mysql");
const { withTransaction } = require("../database/transaction");
const { toMaintenance } = require("../models/maintenanceModel");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { buildListQuery } = require("../utils/queryBuilder");
const { normalizeDateTime } = require("../utils/dateTime");

const findMaintenanceById = async (id) => {
  const rows = await query(
    `SELECT m.*, v.registration_number
     FROM maintenance m
     JOIN vehicles v ON v.id = m.vehicle_id
     WHERE m.id = ? LIMIT 1`,
    [id]
  );

  return rows[0] ? toMaintenance(rows[0]) : null;
};

const openMaintenance = async (payload) =>
  withTransaction(async (connection) => {
    const [vehicleRows] = await connection.execute("SELECT * FROM vehicles WHERE id = ? LIMIT 1 FOR UPDATE", [
      payload.vehicleId
    ]);

    if (!vehicleRows[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
    }

    const vehicle = vehicleRows[0];

    if (vehicle.status === VEHICLE_STATUS.ON_TRIP) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Vehicles on trip cannot be moved into maintenance");
    }

    const [openRecords] = await connection.execute(
      "SELECT id FROM maintenance WHERE vehicle_id = ? AND status IN (?, ?) LIMIT 1",
      [payload.vehicleId, MAINTENANCE_STATUS.OPEN, MAINTENANCE_STATUS.IN_PROGRESS]
    );

    if (openRecords[0]) {
      throw new ApiError(HTTP_STATUS.CONFLICT, "Vehicle already has an open maintenance record");
    }

    const [result] = await connection.execute(
      `INSERT INTO maintenance (vehicle_id, type, issue, status, cost, vendor, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.vehicleId,
        payload.type,
        payload.issue,
        payload.status || MAINTENANCE_STATUS.OPEN,
        payload.cost || 0,
        payload.vendor || null,
        payload.notes || null
      ]
    );

    await connection.execute("UPDATE vehicles SET status = ? WHERE id = ?", [VEHICLE_STATUS.IN_SHOP, payload.vehicleId]);

    const [rows] = await connection.execute(
      `SELECT m.*, v.registration_number
       FROM maintenance m
       JOIN vehicles v ON v.id = m.vehicle_id
       WHERE m.id = ? LIMIT 1`,
      [result.insertId]
    );

    return toMaintenance(rows[0]);
  });

const listMaintenance = async (queryParams) => {
  const { page, limit, offset } = parsePagination(queryParams);
  const filters = buildListQuery({
    allowedSortFields: ["created_at", "opened_at", "closed_at", "status", "cost"],
    defaultSortField: "opened_at",
    searchColumns: ["v.registration_number", "m.vendor", "m.issue"],
    filters: {
      status: { column: "m.status" },
      type: { column: "m.type" },
      vehicleId: { column: "m.vehicle_id" }
    },
    query: queryParams
  });

  const rows = await query(
    `SELECT m.*, v.registration_number
     FROM maintenance m
     JOIN vehicles v ON v.id = m.vehicle_id
     ${filters.whereClause}
     ${filters.orderClause}
     LIMIT ${limit} OFFSET ${offset}`,
    filters.params
  );
  const countRows = await query(
    `SELECT COUNT(*) AS total
     FROM maintenance m
     JOIN vehicles v ON v.id = m.vehicle_id
     ${filters.whereClause}`,
    filters.params
  );

  return {
    items: rows.map(toMaintenance),
    meta: buildPaginationMeta(page, limit, countRows[0].total)
  };
};

const updateMaintenance = async (id, payload) => {
  const current = await findMaintenanceById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Maintenance record not found");
  }

  if (payload.status === MAINTENANCE_STATUS.CLOSED) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Use the close maintenance endpoint to close records");
  }

  await query(
    `UPDATE maintenance
     SET type = ?, issue = ?, status = ?, cost = ?, vendor = ?, notes = ?
     WHERE id = ?`,
    [
      payload.type ?? current.type,
      payload.issue ?? current.issue,
      payload.status ?? current.status,
      payload.cost ?? current.cost,
      payload.vendor ?? current.vendor,
      payload.notes ?? current.notes,
      id
    ]
  );

  return findMaintenanceById(id);
};

const closeMaintenance = async (id, payload) =>
  withTransaction(async (connection) => {
    const [rows] = await connection.execute("SELECT * FROM maintenance WHERE id = ? LIMIT 1 FOR UPDATE", [id]);

    if (!rows[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Maintenance record not found");
    }

    const current = rows[0];

    await connection.execute(
      `UPDATE maintenance
       SET status = ?, closed_at = ?, cost = ?, vendor = ?, notes = ?
       WHERE id = ?`,
      [
        MAINTENANCE_STATUS.CLOSED,
        normalizeDateTime(payload.closedAt) || normalizeDateTime(new Date()),
        payload.cost ?? current.cost,
        payload.vendor ?? current.vendor,
        payload.notes ?? current.notes,
        id
      ]
    );

    await connection.execute("UPDATE vehicles SET status = ? WHERE id = ?", [VEHICLE_STATUS.AVAILABLE, current.vehicle_id]);

    const [resultRows] = await connection.execute(
      `SELECT m.*, v.registration_number
       FROM maintenance m
       JOIN vehicles v ON v.id = m.vehicle_id
       WHERE m.id = ? LIMIT 1`,
      [id]
    );

    return toMaintenance(resultRows[0]);
  });

module.exports = {
  findMaintenanceById,
  openMaintenance,
  listMaintenance,
  updateMaintenance,
  closeMaintenance
};
