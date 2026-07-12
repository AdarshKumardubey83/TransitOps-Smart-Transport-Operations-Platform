const toFuelLog = (row) => ({
  id: row.id,
  vehicleId: row.vehicle_id,
  driverId: row.driver_id,
  tripId: row.trip_id,
  fuelVolumeLiters: Number(row.fuel_volume_liters),
  cost: Number(row.cost),
  odometerKm: Number(row.odometer_km),
  filledAt: row.filled_at,
  stationName: row.station_name,
  notes: row.notes,
  vehicle: row.registration_number
    ? {
        id: row.vehicle_id,
        registrationNumber: row.registration_number
      }
    : null,
  driver: row.driver_full_name
    ? {
        id: row.driver_id,
        fullName: row.driver_full_name
      }
    : null,
  tripNumber: row.trip_number || null,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

module.exports = {
  toFuelLog
};
