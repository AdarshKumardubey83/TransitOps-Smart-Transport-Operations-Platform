const env = require("../config/env");
const { createPool, query } = require("./mysql");

const main = async () => {
  await createPool();
  const result = await query("SELECT DATABASE() AS databaseName, NOW() AS connectedAt");
  console.log(`Connected to ${result[0].databaseName} at ${result[0].connectedAt}`);
  process.exit(0);
};

main().catch((error) => {
  console.error(`Unable to connect to MySQL database ${env.dbName}`, error.message);
  process.exit(1);
});
