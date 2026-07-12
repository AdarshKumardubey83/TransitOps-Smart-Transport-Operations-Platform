const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const { sendSuccess } = require("./utils/apiResponse");

const app = express();

const allowedOrigins = env.appOrigins.includes("*") ? true : env.appOrigins;

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) =>
  sendSuccess(res, 200, `${env.appName} API root`, {
    environment: env.nodeEnv,
    version: "v1",
    health: "/health",
    api: "/api/v1"
  })
);

app.get("/health", (req, res) =>
  sendSuccess(res, 200, `${env.appName} is running`, {
    environment: env.nodeEnv
  })
);

app.use("/api/v1", routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
