const dotenv = require("dotenv");

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  appName: process.env.APP_NAME || "TransitOps API",
  appOrigin: process.env.APP_ORIGIN || "*",
  appOrigins: (process.env.APP_ORIGIN || "*")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET || "change_this_secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  dbHost: process.env.DB_HOST || "127.0.0.1",
  dbPort: Number(process.env.DB_PORT || 3306),
  dbName: process.env.DB_NAME || "transitops",
  dbUser: process.env.DB_USER || "root",
  dbPassword: process.env.DB_PASSWORD || "",
  dbConnectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  autoBootstrapDb: process.env.AUTO_BOOTSTRAP_DB !== "false",
  clearOperationalDataOnBoot:
    process.env.CLEAR_OPERATIONAL_DATA_ON_BOOT !== undefined
      ? process.env.CLEAR_OPERATIONAL_DATA_ON_BOOT !== "false"
      : process.env.NODE_ENV !== "production",
  seedDefaultAdmin: process.env.SEED_DEFAULT_ADMIN !== "false",
  defaultAdminName: process.env.DEFAULT_ADMIN_NAME || "TransitOps Super Admin",
  defaultAdminEmail:
    process.env.DEFAULT_ADMIN_EMAIL || "admin@transitops.local",
  defaultAdminPassword: process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123",
  emailHost: process.env.EMAIL_HOST || null,
  emailPort: Number(process.env.EMAIL_PORT || 587),
  emailSecure: process.env.EMAIL_SECURE === "true",
  emailUser: process.env.EMAIL_USER || "",
  emailPassword: process.env.EMAIL_PASSWORD || "",
  emailFrom: process.env.EMAIL_FROM || "no-reply@transitops.local",
};

module.exports = env;
