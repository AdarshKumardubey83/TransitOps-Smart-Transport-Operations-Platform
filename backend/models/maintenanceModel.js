const toMaintenance = (row) => ({
  id: row.id,
  vehicleId: row.vehicle_id,
  type: row.type,
  issue: row.issue,
  status: row.status,
  openedAt: row.opened_at,
  closedAt: row.closed_at,
  cost: Number(row.cost),
  vendor: row.vendor,
  notes: row.notes,
  vehicle: row.registration_number
    ? {
        id: row.vehicle_id,
        registrationNumber: row.registration_number
      }
    : null,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

module.exports = {
  toMaintenance
};
