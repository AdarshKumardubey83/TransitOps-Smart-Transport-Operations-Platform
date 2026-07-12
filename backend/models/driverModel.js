const toDriver = (row) => ({
  id: row.id,
  fullName: row.full_name,
  employeeId: row.employee_id,
  phone: row.phone,
  licenseNumber: row.license_number,
  licenseExpiry: row.license_expiry,
  status: row.status,
  address: row.address,
  dateOfJoining: row.date_of_joining,
  isActive: Boolean(row.is_active),
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

module.exports = {
  toDriver
};
