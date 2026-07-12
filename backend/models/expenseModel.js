const toExpense = (row) => ({
  id: row.id,
  category: row.category,
  vehicleId: row.vehicle_id,
  driverId: row.driver_id,
  tripId: row.trip_id,
  amount: Number(row.amount),
  expenseDate: row.expense_date,
  vendor: row.vendor,
  description: row.description,
  receiptNumber: row.receipt_number,
  tripNumber: row.trip_number || null,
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
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

module.exports = {
  toExpense
};
