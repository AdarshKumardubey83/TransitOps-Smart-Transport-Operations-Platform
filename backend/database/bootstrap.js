const bcrypt = require("bcryptjs");
const env = require("../config/env");
const { query } = require("./mysql");
const { ROLE_VALUES, ROLES } = require("../constants/roles");
const {
  VEHICLE_STATUS,
  DRIVER_STATUS,
  TRIP_STATUS,
  MAINTENANCE_STATUS,
  MAINTENANCE_TYPE,
  EXPENSE_CATEGORY
} = require("../constants/statuses");

const asSqlEnum = (values) => values.map((value) => `'${value}'`).join(", ");

const ensureIndex = async (tableName, indexName, createSql) => {
  const rows = await query(
    `SELECT 1
     FROM information_schema.statistics
     WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ?
     LIMIT 1`,
    [tableName, indexName]
  );

  if (rows.length === 0) {
    await query(createSql);
  }
};

const clearOperationalData = async () => {
  await query("SET FOREIGN_KEY_CHECKS = 0");
  await query("TRUNCATE TABLE fuel_logs");
  await query("TRUNCATE TABLE expenses");
  await query("TRUNCATE TABLE maintenance");
  await query("TRUNCATE TABLE trips");
  await query("TRUNCATE TABLE drivers");
  await query("TRUNCATE TABLE vehicles");
  await query("SET FOREIGN_KEY_CHECKS = 1");
};

const bootstrapDatabase = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM(${asSqlEnum(ROLE_VALUES)}) NOT NULL,
      phone VARCHAR(20) NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      last_login_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await query(`ALTER TABLE users MODIFY role ENUM(${asSqlEnum(ROLE_VALUES)}) NOT NULL`);

  await query(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      registration_number VARCHAR(30) NOT NULL UNIQUE,
      type VARCHAR(60) NOT NULL,
      make VARCHAR(80) NOT NULL,
      model VARCHAR(80) NOT NULL,
      manufacture_year INT NOT NULL,
      capacity_kg DECIMAL(12, 2) NOT NULL,
      fuel_type VARCHAR(40) NOT NULL,
      status ENUM(${asSqlEnum(Object.values(VEHICLE_STATUS))}) NOT NULL DEFAULT '${VEHICLE_STATUS.AVAILABLE}',
      odometer_km DECIMAL(12, 2) NOT NULL DEFAULT 0,
      assigned_depot VARCHAR(120) NULL,
      insurance_expiry DATE NULL,
      permit_expiry DATE NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS drivers (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      full_name VARCHAR(120) NOT NULL,
      employee_id VARCHAR(30) NOT NULL UNIQUE,
      phone VARCHAR(20) NOT NULL,
      license_number VARCHAR(40) NOT NULL UNIQUE,
      license_expiry DATE NOT NULL,
      status ENUM(${asSqlEnum(Object.values(DRIVER_STATUS))}) NOT NULL DEFAULT '${DRIVER_STATUS.AVAILABLE}',
      address TEXT NULL,
      date_of_joining DATE NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS trips (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      trip_number VARCHAR(40) NOT NULL UNIQUE,
      vehicle_id BIGINT NOT NULL,
      driver_id BIGINT NOT NULL,
      origin VARCHAR(120) NOT NULL,
      destination VARCHAR(120) NOT NULL,
      cargo_type VARCHAR(80) NOT NULL,
      cargo_weight_kg DECIMAL(12, 2) NOT NULL,
      distance_km DECIMAL(12, 2) NOT NULL,
      scheduled_start DATETIME NOT NULL,
      scheduled_end DATETIME NOT NULL,
      actual_start DATETIME NULL,
      actual_end DATETIME NULL,
      status ENUM(${asSqlEnum(Object.values(TRIP_STATUS))}) NOT NULL DEFAULT '${TRIP_STATUS.SCHEDULED}',
      notes TEXT NULL,
      cancelled_reason TEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_trip_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
      CONSTRAINT fk_trip_driver FOREIGN KEY (driver_id) REFERENCES drivers(id)
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS maintenance (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      vehicle_id BIGINT NOT NULL,
      type ENUM(${asSqlEnum(Object.values(MAINTENANCE_TYPE))}) NOT NULL,
      issue TEXT NOT NULL,
      status ENUM(${asSqlEnum(Object.values(MAINTENANCE_STATUS))}) NOT NULL DEFAULT '${MAINTENANCE_STATUS.OPEN}',
      opened_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      closed_at DATETIME NULL,
      cost DECIMAL(12, 2) NOT NULL DEFAULT 0,
      vendor VARCHAR(120) NULL,
      notes TEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_maintenance_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS fuel_logs (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      vehicle_id BIGINT NOT NULL,
      driver_id BIGINT NULL,
      trip_id BIGINT NULL,
      fuel_volume_liters DECIMAL(10, 2) NOT NULL,
      cost DECIMAL(12, 2) NOT NULL,
      odometer_km DECIMAL(12, 2) NOT NULL,
      filled_at DATETIME NOT NULL,
      station_name VARCHAR(120) NULL,
      notes TEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_fuel_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
      CONSTRAINT fk_fuel_driver FOREIGN KEY (driver_id) REFERENCES drivers(id),
      CONSTRAINT fk_fuel_trip FOREIGN KEY (trip_id) REFERENCES trips(id)
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      category ENUM(${asSqlEnum(Object.values(EXPENSE_CATEGORY))}) NOT NULL,
      vehicle_id BIGINT NULL,
      driver_id BIGINT NULL,
      trip_id BIGINT NULL,
      amount DECIMAL(12, 2) NOT NULL,
      expense_date DATE NOT NULL,
      vendor VARCHAR(120) NULL,
      description TEXT NOT NULL,
      receipt_number VARCHAR(60) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_expense_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
      CONSTRAINT fk_expense_driver FOREIGN KEY (driver_id) REFERENCES drivers(id),
      CONSTRAINT fk_expense_trip FOREIGN KEY (trip_id) REFERENCES trips(id)
    )
  `);

  await ensureIndex("vehicles", "idx_vehicle_status", "CREATE INDEX idx_vehicle_status ON vehicles(status)");
  await ensureIndex("drivers", "idx_driver_status", "CREATE INDEX idx_driver_status ON drivers(status)");
  await ensureIndex("trips", "idx_trip_status", "CREATE INDEX idx_trip_status ON trips(status)");
  await ensureIndex(
    "trips",
    "idx_trip_schedule",
    "CREATE INDEX idx_trip_schedule ON trips(scheduled_start, scheduled_end)"
  );
  await ensureIndex(
    "maintenance",
    "idx_maintenance_status",
    "CREATE INDEX idx_maintenance_status ON maintenance(status)"
  );
  await ensureIndex(
    "fuel_logs",
    "idx_fuel_filled_at",
    "CREATE INDEX idx_fuel_filled_at ON fuel_logs(filled_at)"
  );
  await ensureIndex(
    "expenses",
    "idx_expense_date",
    "CREATE INDEX idx_expense_date ON expenses(expense_date)"
  );

  if (env.clearOperationalDataOnBoot) {
    await clearOperationalData();
  }
};

const seedDefaultAdmin = async () => {
  if (!env.seedDefaultAdmin) {
    return;
  }

  const existingAdmin = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [
    env.defaultAdminEmail
  ]);

  if (existingAdmin.length > 0) {
    return;
  }

  const passwordHash = await bcrypt.hash(env.defaultAdminPassword, 10);

  await query(
    `INSERT INTO users (full_name, email, password_hash, role, phone)
     VALUES (?, ?, ?, ?, ?)`,
    [env.defaultAdminName, env.defaultAdminEmail, passwordHash, ROLES.SUPER_ADMIN, null]
  );
};

module.exports = {
  bootstrapDatabase,
  seedDefaultAdmin
};
