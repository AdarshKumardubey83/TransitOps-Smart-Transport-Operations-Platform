const HTTP_STATUS = require("../constants/httpStatus");
const { VEHICLE_STATUS } = require("../constants/statuses");
const ApiError = require("../utils/ApiError");
const { query } = require("../database/mysql");
const { toVehicle } = require("../models/vehicleModel");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { buildListQuery } = require("../utils/queryBuilder");

const findVehicleById = async (id) => {
  const rows = await query("SELECT * FROM vehicles WHERE id = ? LIMIT 1", [id]);
  return rows[0] ? toVehicle(rows[0]) : null;
};

const createVehicle = async (payload) => {
  const existing = await query("SELECT id FROM vehicles WHERE registration_number = ? LIMIT 1", [
    payload.registrationNumber
  ]);

  if (existing.length > 0) {
    throw new ApiError(HTTP_STATUS.CONFLICT, "Vehicle registration number must be unique");
  }

  const result = await query(
    `INSERT INTO vehicles
     (registration_number, type, make, model, manufacture_year, capacity_kg, fuel_type, status,
      odometer_km, assigned_depot, insurance_expiry, permit_expiry, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      payload.registrationNumber,
      payload.type,
      payload.make,
      payload.model,
      payload.manufactureYear,
      payload.capacityKg,
      payload.fuelType,
      payload.status || VEHICLE_STATUS.AVAILABLE,
      payload.odometerKm || 0,
      payload.assignedDepot || null,
      payload.insuranceExpiry || null,
      payload.permitExpiry || null,
      payload.isActive ?? true
    ]
  );

  return findVehicleById(result.insertId);
};

const listVehicles = async (queryParams) => {
  const { page, limit, offset } = parsePagination(queryParams);
  const { whereClause, params, orderClause } = buildListQuery({
    allowedSortFields: ["created_at", "registration_number", "status", "capacity_kg", "odometer_km"],
    defaultSortField: "created_at",
    searchColumns: ["registration_number", "make", "model", "assigned_depot"],
    filters: {
      status: { column: "status" },
      type: { column: "type" },
      fuelType: { column: "fuel_type" },
      assignedDepot: { column: "assigned_depot" },
      isActive: { column: "is_active" }
    },
    query: queryParams
  });

  const rows = await query(
    `SELECT * FROM vehicles ${whereClause} ${orderClause} LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const countRows = await query(`SELECT COUNT(*) AS total FROM vehicles ${whereClause}`, params);

  return {
    items: rows.map(toVehicle),
    meta: buildPaginationMeta(page, limit, countRows[0].total)
  };
};

const updateVehicle = async (id, payload) => {
  const current = await findVehicleById(id);

  if (!current) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
  }

  if (
    payload.registrationNumber &&
    payload.registrationNumber !== current.registrationNumber
  ) {
    const existing = await query(
      "SELECT id FROM vehicles WHERE registration_number = ? AND id <> ? LIMIT 1",
      [payload.registrationNumber, id]
    );

    if (existing.length > 0) {
      throw new ApiError(HTTP_STATUS.CONFLICT, "Vehicle registration number must be unique");
    }
  }

  await query(
    `UPDATE vehicles
     SET registration_number = ?, type = ?, make = ?, model = ?, manufacture_year = ?, capacity_kg = ?,
         fuel_type = ?, status = ?, odometer_km = ?, assigned_depot = ?, insurance_expiry = ?,
         permit_expiry = ?, is_active = ?
     WHERE id = ?`,
    [
      payload.registrationNumber ?? current.registrationNumber,
      payload.type ?? current.type,
      payload.make ?? current.make,
      payload.model ?? current.model,
      payload.manufactureYear ?? current.manufactureYear,
      payload.capacityKg ?? current.capacityKg,
      payload.fuelType ?? current.fuelType,
      payload.status ?? current.status,
      payload.odometerKm ?? current.odometerKm,
      payload.assignedDepot ?? current.assignedDepot,
      payload.insuranceExpiry ?? current.insuranceExpiry,
      payload.permitExpiry ?? current.permitExpiry,
      payload.isActive ?? current.isActive,
      id
    ]
  );

  return findVehicleById(id);
};

const deleteVehicle = async (id) => {
  const vehicle = await findVehicleById(id);

  if (!vehicle) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "Vehicle not found");
  }

  if (vehicle.status === VEHICLE_STATUS.ON_TRIP) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Vehicles on trip cannot be deleted");
  }

  await query("UPDATE vehicles SET is_active = FALSE WHERE id = ?", [id]);
};

module.exports = {
  findVehicleById,
  createVehicle,
  listVehicles,
  updateVehicle,
  deleteVehicle
};
