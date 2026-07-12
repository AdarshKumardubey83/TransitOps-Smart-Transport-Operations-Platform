const env = require("./config/env");
const app = require("./app");
const { createPool } = require("./database/mysql");
const { bootstrapDatabase, seedDefaultAdmin } = require("./database/bootstrap");

const startServer = async () => {
  await createPool();

  if (env.autoBootstrapDb) {
    await bootstrapDatabase();
    await seedDefaultAdmin();
  }

  app.listen(env.port, () => {
    console.log(`${env.appName} listening on port ${env.port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
