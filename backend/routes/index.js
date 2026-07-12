const express = require("express");
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const vehicleRoutes = require("./vehicleRoutes");
const driverRoutes = require("./driverRoutes");
const tripRoutes = require("./tripRoutes");
const maintenanceRoutes = require("./maintenanceRoutes");
const fuelLogRoutes = require("./fuelLogRoutes");
const expenseRoutes = require("./expenseRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const searchRoutes = require("./searchRoutes");

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TransitOps API root"
  });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/vehicles", vehicleRoutes);
router.use("/drivers", driverRoutes);
router.use("/trips", tripRoutes);
router.use("/maintenance", maintenanceRoutes);
router.use("/fuel-logs", fuelLogRoutes);
router.use("/expenses", expenseRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/search", searchRoutes);

module.exports = router;
