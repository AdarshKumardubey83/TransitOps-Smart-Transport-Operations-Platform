const { query } = require("../database/mysql");

const globalSearch = async (term) => {
  const likeTerm = `%${term}%`;

  const [vehicles, drivers, trips] = await Promise.all([
    query(
      `SELECT id, registration_number, status
       FROM vehicles
       WHERE registration_number LIKE ? OR make LIKE ? OR model LIKE ?
       ORDER BY registration_number ASC
       LIMIT 10`,
      [likeTerm, likeTerm, likeTerm]
    ),
    query(
      `SELECT id, full_name, employee_id, status
       FROM drivers
       WHERE full_name LIKE ? OR employee_id LIKE ? OR license_number LIKE ?
       ORDER BY full_name ASC
       LIMIT 10`,
      [likeTerm, likeTerm, likeTerm]
    ),
    query(
      `SELECT id, trip_number, origin, destination, status
       FROM trips
       WHERE trip_number LIKE ? OR origin LIKE ? OR destination LIKE ?
       ORDER BY created_at DESC
       LIMIT 10`,
      [likeTerm, likeTerm, likeTerm]
    )
  ]);

  return {
    vehicles: vehicles.map((row) => ({
      id: row.id,
      registrationNumber: row.registration_number,
      status: row.status
    })),
    drivers: drivers.map((row) => ({
      id: row.id,
      fullName: row.full_name,
      employeeId: row.employee_id,
      status: row.status
    })),
    trips: trips.map((row) => ({
      id: row.id,
      tripNumber: row.trip_number,
      origin: row.origin,
      destination: row.destination,
      status: row.status
    }))
  };
};

const getFilterOptions = async () => {
  const [vehicleTypes, fuelTypes, depots] = await Promise.all([
    query("SELECT DISTINCT type FROM vehicles WHERE type IS NOT NULL ORDER BY type ASC"),
    query("SELECT DISTINCT fuel_type FROM vehicles WHERE fuel_type IS NOT NULL ORDER BY fuel_type ASC"),
    query("SELECT DISTINCT assigned_depot FROM vehicles WHERE assigned_depot IS NOT NULL ORDER BY assigned_depot ASC")
  ]);

  return {
    vehicleTypes: vehicleTypes.map((row) => row.type),
    fuelTypes: fuelTypes.map((row) => row.fuel_type),
    depots: depots.map((row) => row.assigned_depot)
  };
};

module.exports = {
  globalSearch,
  getFilterOptions
};
