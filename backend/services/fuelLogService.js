const HTTP_STATUS = require("../constants/httpStatus");
const ApiError = require("../utils/ApiError");
const { query } = require("../database/mysql");
const { toFuelLog } = require("../models/fuelLogModel");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { buildListQuery } = require("../utils/queryBuilder");
const { normalizeDateTime } = require("../utils/dateTime");

const findFuelLogById = async (id) => {
  const rows = await query(
    `SELECT f.*, v.registration_number, d.full_name AS driver_full_name, t.trip_number
     FROM fuel_logs f
     JOIN vehicles v ON v.id = f.vehicle_id
     LEFT JOIN drivers d ON d.id = f.driver_id
     LEFT JOIN trips t ON t.id = f.trip_id
     WHERE f.id = ? LIMIT 1`,
    [id]
  );

  return rows[0] ? toFuelLog(rows[0]) : null;
};

const ensureAssociations = async ({ vehicleId, driverId, tripId }) => {
  const vehicleRows = await query("SELECT id FROM vehicles WHERE id = ? LIMIT 1", [vehicleId]);
  if (!vehicleRows[0]) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
  }

  if (driverId) {
    const driverRows = await query("SELECT id FROM drivers WHERE id = ? LIMIT 1", [driverId]);
    if (!driverRows[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Driver not found");
    }
  }

  if (tripId) {
    const tripRows = await query("SELECT id FROM trips WHERE id = ? LIMIT 1", [tripId]);
    if (!tripRows[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
    }
  }
};

const createFuelLog = async (payload) => {
  await ensureAssociations(payload);

  const result = await query(
    `INSERT INTO fuel_logs
     (vehicle_id, driver_id, trip_id, fuel_volume_liters, cost, odometer_km, filled_at, station_name, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.vehicleId,
      payload.driverId || null,
      payload.tripId || null,
      payload.fuelVolumeLiters,
      payload.cost,
      payload.odometerKm,
      normalizeDateTime(payload.filledAt),
      payload.stationName || null,
      payload.notes || null
    ]
  );

  return findFuelLogById(result.insertId);
};

const listFuelLogs = async (queryParams) => {
  const { page, limit, offset } = parsePagination(queryParams);
  const filters = buildListQuery({
    allowedSortFields: ["created_at", "filled_at", "cost", "fuel_volume_liters", "odometer_km"],
    defaultSortField: "filled_at",
    searchColumns: ["v.registration_number", "d.full_name", "t.trip_number", "f.station_name"],
    filters: {
      vehicleId: { column: "f.vehicle_id" },
      driverId: { column: "f.driver_id" },
      tripId: { column: "f.trip_id" }
    },
    query: queryParams
  });

  const whereParts = filters.whereClause ? [filters.whereClause.replace("WHERE ", "")] : [];
  const params = [...filters.params];

  if (queryParams.startDate && queryParams.endDate) {
    whereParts.push("DATE(f.filled_at) BETWEEN ? AND ?");
    params.push(queryParams.startDate, queryParams.endDate);
  }

  const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

  const rows = await query(
    `SELECT f.*, v.registration_number, d.full_name AS driver_full_name, t.trip_number
     FROM fuel_logs f
     JOIN vehicles v ON v.id = f.vehicle_id
     LEFT JOIN drivers d ON d.id = f.driver_id
     LEFT JOIN trips t ON t.id = f.trip_id
     ${whereClause}
     ${filters.orderClause}
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const countRows = await query(
    `SELECT COUNT(*) AS total
     FROM fuel_logs f
     JOIN vehicles v ON v.id = f.vehicle_id
     LEFT JOIN drivers d ON d.id = f.driver_id
     LEFT JOIN trips t ON t.id = f.trip_id
     ${whereClause}`,
    params
  );

  return {
    items: rows.map(toFuelLog),
    meta: buildPaginationMeta(page, limit, countRows[0].total)
  };
};

const updateFuelLog = async (id, payload) => {
  const current = await findFuelLogById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Fuel log not found");
  }

  await ensureAssociations({
    vehicleId: payload.vehicleId ?? current.vehicleId,
    driverId: payload.driverId ?? current.driverId,
    tripId: payload.tripId ?? current.tripId
  });

  await query(
    `UPDATE fuel_logs
     SET vehicle_id = ?, driver_id = ?, trip_id = ?, fuel_volume_liters = ?, cost = ?,
         odometer_km = ?, filled_at = ?, station_name = ?, notes = ?
     WHERE id = ?`,
    [
      payload.vehicleId ?? current.vehicleId,
      payload.driverId ?? current.driverId,
      payload.tripId ?? current.tripId,
      payload.fuelVolumeLiters ?? current.fuelVolumeLiters,
      payload.cost ?? current.cost,
      payload.odometerKm ?? current.odometerKm,
      payload.filledAt ? normalizeDateTime(payload.filledAt) : current.filledAt,
      payload.stationName ?? current.stationName,
      payload.notes ?? current.notes,
      id
    ]
  );

  return findFuelLogById(id);
};

const deleteFuelLog = async (id) => {
  const current = await findFuelLogById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Fuel log not found");
  }

  await query("DELETE FROM fuel_logs WHERE id = ?", [id]);
};

module.exports = {
  findFuelLogById,
  createFuelLog,
  listFuelLogs,
  updateFuelLog,
  deleteFuelLog
};
