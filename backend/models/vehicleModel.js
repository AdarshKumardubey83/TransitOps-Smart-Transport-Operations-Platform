const toVehicle = (row) => ({
  id: row.id,
  registrationNumber: row.registration_number,
  type: row.type,
  make: row.make,
  model: row.model,
  manufactureYear: row.manufacture_year,
  capacityKg: Number(row.capacity_kg),
  fuelType: row.fuel_type,
  status: row.status,
  odometerKm: Number(row.odometer_km),
  assignedDepot: row.assigned_depot,
  insuranceExpiry: row.insurance_expiry,
  permitExpiry: row.permit_expiry,
  isActive: Boolean(row.is_active),
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

module.exports = {
  toVehicle
};
