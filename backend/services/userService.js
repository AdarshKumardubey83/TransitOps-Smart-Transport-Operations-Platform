const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const HTTP_STATUS = require("../constants/httpStatus");
const { ROLES, ROLE_VALUES } = require("../constants/roles");
const { DRIVER_STATUS } = require("../constants/statuses");
const ApiError = require("../utils/ApiError");
const { query } = require("../database/mysql");
const { withTransaction } = require("../database/transaction");
const { toAuthUser, toUser } = require("../models/userModel");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination");
const { buildListQuery } = require("../utils/queryBuilder");
const { generateCode } = require("../utils/idGenerator");
const { normalizeDate } = require("../utils/dateTime");

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });

const findUserById = async (id) => {
  const rows = await query("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  return rows[0] ? toAuthUser(rows[0]) : null;
};

const createUser = async (payload) => {
  const existing = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [payload.email]);

  if (existing.length > 0) {
    throw new ApiError(HTTP_STATUS.CONFLICT, "Email address is already in use");
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const isActive = payload.isActive === false || payload.isActive === "false" ? 0 : 1;
  return withTransaction(async (connection) => {
    const [result] = await connection.execute(
      `INSERT INTO users (full_name, email, password_hash, role, phone, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        payload.fullName,
        payload.email,
        passwordHash,
        payload.role || ROLES.VIEWER,
        payload.phone || null,
        isActive
      ]
    );

    const [createdRows] = await connection.execute("SELECT * FROM users WHERE id = ? LIMIT 1", [result.insertId]);
    const createdUser = createdRows[0];

    if (createdUser.role === ROLES.DRIVER) {
      const today = normalizeDate(new Date());
      const licenseExpiry = normalizeDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000));

      await connection.execute(
        `INSERT INTO drivers
         (full_name, employee_id, phone, license_number, license_expiry, status, address, date_of_joining, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          createdUser.full_name,
          generateCode("driver"),
          payload.phone || "0000000000",
          generateCode("driver"),
          licenseExpiry,
          DRIVER_STATUS.AVAILABLE,
          null,
          today,
          1
        ]
      );
    }

    return toUser(createdUser);
  });
};

const loginUser = async ({ email, password }) => {
  const rows = await query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);

  if (!rows[0]) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid email or password");
  }

  const user = toAuthUser(rows[0]);
  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches || !user.isActive) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid email or password");
  }

  await query("UPDATE users SET last_login_at = NOW() WHERE id = ?", [user.id]);

  return {
    token: signToken(user),
    user: {
      ...toUser({
        ...rows[0],
        last_login_at: new Date()
      })
    }
  };
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
  }

  const passwordMatches = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!passwordMatches) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await query("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
};

const listUsers = async (queryParams) => {
  const { page, limit, offset } = parsePagination(queryParams);
  const { whereClause, params, orderClause } = buildListQuery({
    allowedSortFields: ["created_at", "full_name", "email", "role", "last_login_at"],
    defaultSortField: "created_at",
    searchColumns: ["full_name", "email"],
    filters: {
      role: { column: "role" },
      isActive: { column: "is_active" }
    },
    query: queryParams
  });

  const rows = await query(
    `SELECT * FROM users ${whereClause} ${orderClause} LIMIT ${limit} OFFSET ${offset}`,
    params
  );
  const countRows = await query(`SELECT COUNT(*) AS total FROM users ${whereClause}`, params);

  return {
    items: rows.map(toUser),
    meta: buildPaginationMeta(page, limit, countRows[0].total)
  };
};

const updateUser = async (id, payload) => {
  const user = await findUserById(id);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, "User not found");
  }

  if (payload.role && !ROLE_VALUES.includes(payload.role)) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid role value");
  }

  await query(
    `UPDATE users
     SET full_name = ?, role = ?, phone = ?, is_active = ?
     WHERE id = ?`,
    [
      payload.fullName ?? user.fullName,
      payload.role ?? user.role,
      payload.phone ?? user.phone,
      payload.isActive ?? user.isActive,
      id
    ]
  );

  const updatedUser = await findUserById(id);
  return toUser(updatedUser);
};

module.exports = {
  signToken,
  findUserById,
  createUser,
  loginUser,
  changePassword,
  listUsers,
  updateUser
};
