const HTTP_STATUS = require("../constants/httpStatus");
const { VEHICLE_STATUS, DRIVER_STATUS, TRIP_STATUS, MAINTENANCE_STATUS } = require("../constants/statuses");
const ApiError = require("../utils/ApiError");
const { query } = require("../database/mysql");
const { withTransaction } = require("../database/transaction");
const { toTrip } = require("../models/tripModel");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { buildListQuery } = require("../utils/queryBuilder");
const { generateCode } = require("../utils/idGenerator");
const { normalizeDateTime } = require("../utils/dateTime");

const findTripById = async (id) => {
  const rows = await query(
    `SELECT t.*, v.registration_number AS vehicle_registration_number, v.status AS vehicle_status,
            d.full_name AS driver_full_name, d.status AS driver_status
     FROM trips t
     JOIN vehicles v ON v.id = t.vehicle_id
     JOIN drivers d ON d.id = t.driver_id
     WHERE t.id = ? LIMIT 1`,
    [id]
  );

  return rows[0] ? toTrip(rows[0]) : null;
};

const ensureTripResources = async (vehicleId, driverId, cargoWeightKg) => {
  const vehicleRows = await query("SELECT * FROM vehicles WHERE id = ? LIMIT 1", [vehicleId]);
  const driverRows = await query("SELECT * FROM drivers WHERE id = ? LIMIT 1", [driverId]);

  if (!vehicleRows[0]) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
  }

  if (!driverRows[0]) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Driver not found");
  }

  const vehicle = vehicleRows[0];
  const driver = driverRows[0];

  if (Number(cargoWeightKg) > Number(vehicle.capacity_kg)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Cargo weight cannot exceed vehicle capacity");
  }

  return {
    vehicle,
    driver
  };
};

const createTrip = async (payload) => {
  await ensureTripResources(payload.vehicleId, payload.driverId, payload.cargoWeightKg);

  const tripNumber = payload.tripNumber || generateCode("trip");
  const duplicate = await query("SELECT id FROM trips WHERE trip_number = ? LIMIT 1", [tripNumber]);

  if (duplicate.length > 0) {
    throw new ApiError(HTTP_STATUS.CONFLICT, "Trip number must be unique");
  }

  if (payload.status && payload.status !== TRIP_STATUS.SCHEDULED) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Trips must be created in scheduled status");
  }

  const result = await query(
    `INSERT INTO trips
     (trip_number, vehicle_id, driver_id, origin, destination, cargo_type, cargo_weight_kg, distance_km,
      scheduled_start, scheduled_end, actual_start, actual_end, status, notes, cancelled_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tripNumber,
      payload.vehicleId,
      payload.driverId,
      payload.origin,
      payload.destination,
      payload.cargoType,
      payload.cargoWeightKg,
      payload.distanceKm,
      normalizeDateTime(payload.scheduledStart),
      normalizeDateTime(payload.scheduledEnd),
      normalizeDateTime(payload.actualStart) || null,
      normalizeDateTime(payload.actualEnd) || null,
      payload.status || TRIP_STATUS.SCHEDULED,
      payload.notes || null,
      null
    ]
  );

  return findTripById(result.insertId);
};

const listTrips = async (queryParams) => {
  const { page, limit, offset } = parsePagination(queryParams);
  const filters = buildListQuery({
    allowedSortFields: ["created_at", "scheduled_start", "scheduled_end", "status", "distance_km"],
    defaultSortField: "scheduled_start",
    searchColumns: ["trip_number", "origin", "destination", "cargo_type"],
    filters: {
      status: { column: "t.status" },
      vehicleId: { column: "t.vehicle_id" },
      driverId: { column: "t.driver_id" }
    },
    query: queryParams
  });

  const whereParts = filters.whereClause ? [filters.whereClause.replace("WHERE ", "")] : [];
  const params = [...filters.params];

  if (queryParams.startDate && queryParams.endDate) {
    whereParts.push("DATE(t.scheduled_start) BETWEEN ? AND ?");
    params.push(queryParams.startDate, queryParams.endDate);
  }

  const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

  const rows = await query(
    `SELECT t.*, v.registration_number AS vehicle_registration_number, v.status AS vehicle_status,
            d.full_name AS driver_full_name, d.status AS driver_status
     FROM trips t
     JOIN vehicles v ON v.id = t.vehicle_id
     JOIN drivers d ON d.id = t.driver_id
     ${whereClause}
     ${filters.orderClause}
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const countRows = await query(
    `SELECT COUNT(*) AS total
     FROM trips t
     JOIN vehicles v ON v.id = t.vehicle_id
     JOIN drivers d ON d.id = t.driver_id
     ${whereClause}`,
    params
  );

  return {
    items: rows.map(toTrip),
    meta: buildPaginationMeta(page, limit, countRows[0].total)
  };
};

const updateTrip = async (id, payload) => {
  const current = await findTripById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
  }

  if ([TRIP_STATUS.DISPATCHED, TRIP_STATUS.IN_PROGRESS, TRIP_STATUS.COMPLETED].includes(current.status)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Dispatched or completed trips cannot be edited");
  }

  const nextVehicleId = payload.vehicleId ?? current.vehicleId;
  const nextDriverId = payload.driverId ?? current.driverId;
  const nextCargoWeight = payload.cargoWeightKg ?? current.cargoWeightKg;
  await ensureTripResources(nextVehicleId, nextDriverId, nextCargoWeight);

  await query(
    `UPDATE trips
     SET vehicle_id = ?, driver_id = ?, origin = ?, destination = ?, cargo_type = ?, cargo_weight_kg = ?,
         distance_km = ?, scheduled_start = ?, scheduled_end = ?, notes = ?
     WHERE id = ?`,
    [
      nextVehicleId,
      nextDriverId,
      payload.origin ?? current.origin,
      payload.destination ?? current.destination,
      payload.cargoType ?? current.cargoType,
      nextCargoWeight,
      payload.distanceKm ?? current.distanceKm,
      payload.scheduledStart ? normalizeDateTime(payload.scheduledStart) : current.scheduledStart,
      payload.scheduledEnd ? normalizeDateTime(payload.scheduledEnd) : current.scheduledEnd,
      payload.notes ?? current.notes,
      id
    ]
  );

  return findTripById(id);
};

const dispatchTrip = async (id) =>
  withTransaction(async (connection) => {
    const [tripRows] = await connection.execute("SELECT * FROM trips WHERE id = ? LIMIT 1 FOR UPDATE", [id]);

    if (!tripRows[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
    }

    const trip = tripRows[0];

    if (trip.status !== TRIP_STATUS.SCHEDULED) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Only scheduled trips can be dispatched");
    }

    const [[vehicle], [driver], [openMaintenance]] = await Promise.all([
      connection.execute("SELECT * FROM vehicles WHERE id = ? LIMIT 1 FOR UPDATE", [trip.vehicle_id]),
      connection.execute("SELECT * FROM drivers WHERE id = ? LIMIT 1 FOR UPDATE", [trip.driver_id]),
      connection.execute(
        "SELECT id FROM maintenance WHERE vehicle_id = ? AND status IN (?, ?) LIMIT 1",
        [trip.vehicle_id, MAINTENANCE_STATUS.OPEN, MAINTENANCE_STATUS.IN_PROGRESS]
      )
    ]);

    if (!vehicle[0] || !driver[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip resources are missing");
    }

    const selectedVehicle = vehicle[0];
    const selectedDriver = driver[0];

    if (selectedVehicle.status === VEHICLE_STATUS.RETIRED) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Retired vehicles cannot be dispatched");
    }

    if (selectedVehicle.status === VEHICLE_STATUS.IN_SHOP || openMaintenance[0]) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Vehicles in maintenance cannot be dispatched");
    }

    if (selectedVehicle.status === VEHICLE_STATUS.ON_TRIP) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Vehicles already on trip cannot be dispatched");
    }

    if (selectedDriver.status === DRIVER_STATUS.ON_TRIP) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Drivers already on trip cannot be dispatched");
    }

    if (selectedDriver.status === DRIVER_STATUS.SUSPENDED) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Suspended drivers cannot be dispatched");
    }

    if (new Date(selectedDriver.license_expiry) < new Date()) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Drivers with expired licenses cannot be dispatched");
    }

    if (Number(trip.cargo_weight_kg) > Number(selectedVehicle.capacity_kg)) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Cargo weight cannot exceed vehicle capacity");
    }

    await connection.execute("UPDATE vehicles SET status = ? WHERE id = ?", [VEHICLE_STATUS.ON_TRIP, trip.vehicle_id]);
    await connection.execute("UPDATE drivers SET status = ? WHERE id = ?", [DRIVER_STATUS.ON_TRIP, trip.driver_id]);
    await connection.execute(
      "UPDATE trips SET status = ?, actual_start = COALESCE(actual_start, NOW()) WHERE id = ?",
      [TRIP_STATUS.DISPATCHED, id]
    );

    const [rows] = await connection.execute(
      `SELECT t.*, v.registration_number AS vehicle_registration_number, v.status AS vehicle_status,
              d.full_name AS driver_full_name, d.status AS driver_status
       FROM trips t
       JOIN vehicles v ON v.id = t.vehicle_id
       JOIN drivers d ON d.id = t.driver_id
       WHERE t.id = ? LIMIT 1`,
      [id]
    );

    return toTrip(rows[0]);
  });

const completeTrip = async (id, payload) =>
  withTransaction(async (connection) => {
    const [tripRows] = await connection.execute("SELECT * FROM trips WHERE id = ? LIMIT 1 FOR UPDATE", [id]);

    if (!tripRows[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
    }

    const trip = tripRows[0];

    if (![TRIP_STATUS.DISPATCHED, TRIP_STATUS.IN_PROGRESS].includes(trip.status)) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Only active trips can be completed");
    }

    await connection.execute("UPDATE vehicles SET status = ? WHERE id = ?", [VEHICLE_STATUS.AVAILABLE, trip.vehicle_id]);
    await connection.execute("UPDATE drivers SET status = ? WHERE id = ?", [DRIVER_STATUS.AVAILABLE, trip.driver_id]);
    await connection.execute(
      `UPDATE trips
       SET status = ?, actual_end = ?, notes = ?
       WHERE id = ?`,
      [
        TRIP_STATUS.COMPLETED,
        normalizeDateTime(payload.actualEnd) || normalizeDateTime(new Date()),
        payload.notes || trip.notes,
        id
      ]
    );

    const [rows] = await connection.execute(
      `SELECT t.*, v.registration_number AS vehicle_registration_number, v.status AS vehicle_status,
              d.full_name AS driver_full_name, d.status AS driver_status
       FROM trips t
       JOIN vehicles v ON v.id = t.vehicle_id
       JOIN drivers d ON d.id = t.driver_id
       WHERE t.id = ? LIMIT 1`,
      [id]
    );

    return toTrip(rows[0]);
  });

const cancelTrip = async (id, reason) =>
  withTransaction(async (connection) => {
    const [tripRows] = await connection.execute("SELECT * FROM trips WHERE id = ? LIMIT 1 FOR UPDATE", [id]);

    if (!tripRows[0]) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
    }

    const trip = tripRows[0];

    if (trip.status === TRIP_STATUS.COMPLETED) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Completed trips cannot be cancelled");
    }

    if (trip.status === TRIP_STATUS.CANCELLED) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Trip is already cancelled");
    }

    if ([TRIP_STATUS.DISPATCHED, TRIP_STATUS.IN_PROGRESS].includes(trip.status)) {
      await connection.execute("UPDATE vehicles SET status = ? WHERE id = ?", [VEHICLE_STATUS.AVAILABLE, trip.vehicle_id]);
      await connection.execute("UPDATE drivers SET status = ? WHERE id = ?", [DRIVER_STATUS.AVAILABLE, trip.driver_id]);
    }

    await connection.execute("UPDATE trips SET status = ?, cancelled_reason = ? WHERE id = ?", [
      TRIP_STATUS.CANCELLED,
      reason,
      id
    ]);

    const [rows] = await connection.execute(
      `SELECT t.*, v.registration_number AS vehicle_registration_number, v.status AS vehicle_status,
              d.full_name AS driver_full_name, d.status AS driver_status
       FROM trips t
       JOIN vehicles v ON v.id = t.vehicle_id
       JOIN drivers d ON d.id = t.driver_id
       WHERE t.id = ? LIMIT 1`,
      [id]
    );

    return toTrip(rows[0]);
  });

const deleteTrip = async (id) => {
  const trip = await findTripById(id);

  if (!trip) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Trip not found");
  }

  if ([TRIP_STATUS.DISPATCHED, TRIP_STATUS.IN_PROGRESS, TRIP_STATUS.COMPLETED].includes(trip.status)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Only scheduled or cancelled trips can be deleted");
  }

  await query("DELETE FROM trips WHERE id = ?", [id]);
};

module.exports = {
  findTripById,
  createTrip,
  listTrips,
  updateTrip,
  dispatchTrip,
  completeTrip,
  cancelTrip,
  deleteTrip
};
