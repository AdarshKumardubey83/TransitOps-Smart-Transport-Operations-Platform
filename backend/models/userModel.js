const toUser = (row) => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  role: row.role,
  phone: row.phone,
  isActive: Boolean(row.is_active),
  lastLoginAt: row.last_login_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const toAuthUser = (row) => ({
  ...toUser(row),
  passwordHash: row.password_hash
});

module.exports = {
  toUser,
  toAuthUser
};
