const mysql = require("mysql2/promise");
const env = require("../config/env");

let pool;

const createPool = async () => {
  if (!pool) {
    const bootstrapConnection = await mysql.createConnection({
      host: env.dbHost,
      port: env.dbPort,
      user: env.dbUser,
      password: env.dbPassword
    });

    await bootstrapConnection.query(`CREATE DATABASE IF NOT EXISTS \`${env.dbName}\``);
    await bootstrapConnection.end();

    pool = mysql.createPool({
      host: env.dbHost,
      port: env.dbPort,
      user: env.dbUser,
      password: env.dbPassword,
      database: env.dbName,
      waitForConnections: true,
      connectionLimit: env.dbConnectionLimit,
      namedPlaceholders: false
    });
  }

  return pool;
};

const getPool = async () => {
  if (!pool) {
    await createPool();
  }

  return pool;
};

const query = async (sql, params = []) => {
  const activePool = await getPool();
  const [result] = await activePool.execute(sql, params);
  return result;
};

module.exports = {
  createPool,
  getPool,
  query
};
