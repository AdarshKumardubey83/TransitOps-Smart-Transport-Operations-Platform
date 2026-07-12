const toTrip = (row) => ({
  id: row.id,
  tripNumber: row.trip_number,
  vehicleId: row.vehicle_id,
  driverId: row.driver_id,
  origin: row.origin,
  destination: row.destination,
  cargoType: row.cargo_type,
  cargoWeightKg: Number(row.cargo_weight_kg),
  distanceKm: Number(row.distance_km),
  scheduledStart: row.scheduled_start,
  scheduledEnd: row.scheduled_end,
  actualStart: row.actual_start,
  actualEnd: row.actual_end,
  status: row.status,
  notes: row.notes,
  cancelledReason: row.cancelled_reason,
  vehicle: row.vehicle_registration_number
    ? {
        id: row.vehicle_id,
        registrationNumber: row.vehicle_registration_number,
        status: row.vehicle_status
      }
    : null,
  driver: row.driver_full_name
    ? {
        id: row.driver_id,
        fullName: row.driver_full_name,
        status: row.driver_status
      }
    : null,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

module.exports = {
  toTrip
};
