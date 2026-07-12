const { query } = require("../database/mysql");

const getDashboardSummary = async () => {
  const countsRows = await query(
    `SELECT
       (SELECT COUNT(*) FROM vehicles) AS totalVehicles,
       (SELECT COUNT(*) FROM vehicles WHERE status = 'available') AS availableVehicles,
       (SELECT COUNT(*) FROM drivers) AS totalDrivers,
       (SELECT COUNT(*) FROM drivers WHERE status = 'available') AS availableDrivers,
       (SELECT COUNT(*) FROM trips) AS totalTrips,
       (SELECT COUNT(*) FROM trips WHERE status = 'dispatched') AS activeTrips,
       (SELECT COUNT(*) FROM maintenance WHERE status IN ('open', 'in_progress')) AS openMaintenance`
  );
  const financeRows = await query(
    `SELECT
       COALESCE((SELECT SUM(cost) FROM fuel_logs), 0) AS totalFuelSpend,
       COALESCE((SELECT SUM(amount) FROM expenses), 0) AS totalExpenses`
  );
  const counts = countsRows[0];
  const finance = financeRows[0];

  return {
    fleet: counts,
    finance: {
      totalFuelSpend: Number(finance.totalFuelSpend),
      totalExpenses: Number(finance.totalExpenses)
    }
  };
};

const getFleetUtilization = async () => {
  const rows = await query(
    `SELECT
       id,
       registration_number,
       status,
       CASE
         WHEN status = 'on_trip' THEN 100
         WHEN status = 'in_shop' THEN 0
         WHEN status = 'retired' THEN 0
         ELSE 0
       END AS utilizationPercent
     FROM vehicles
     ORDER BY registration_number ASC`
  );

  const totals = await query(
    `SELECT
       COUNT(*) AS totalVehicles,
       SUM(CASE WHEN status = 'on_trip' THEN 1 ELSE 0 END) AS onTripVehicles
     FROM vehicles`
  );

  return {
    summary: {
      totalVehicles: totals[0].totalVehicles,
      onTripVehicles: totals[0].onTripVehicles,
      utilizationPercent:
        totals[0].totalVehicles === 0
          ? 0
          : Number(((totals[0].onTripVehicles / totals[0].totalVehicles) * 100).toFixed(2))
    },
    vehicles: rows.map((row) => ({
      id: row.id,
      registrationNumber: row.registration_number,
      status: row.status,
      utilizationPercent: Number(row.utilizationPercent)
    }))
  };
};

const getFuelEfficiency = async () => {
  const rows = await query(
    `SELECT
       v.id,
       v.registration_number,
       COALESCE(td.totalDistanceKm, 0) AS totalDistanceKm,
       COALESCE(tf.totalFuelLiters, 0) AS totalFuelLiters,
       CASE
         WHEN COALESCE(tf.totalFuelLiters, 0) = 0 THEN 0
         ELSE ROUND(COALESCE(td.totalDistanceKm, 0) / tf.totalFuelLiters, 2)
       END AS kmPerLiter
     FROM vehicles v
     LEFT JOIN (
       SELECT vehicle_id, SUM(distance_km) AS totalDistanceKm
       FROM trips
       WHERE status = 'completed'
       GROUP BY vehicle_id
     ) td ON td.vehicle_id = v.id
     LEFT JOIN (
       SELECT vehicle_id, SUM(fuel_volume_liters) AS totalFuelLiters
       FROM fuel_logs
       GROUP BY vehicle_id
     ) tf ON tf.vehicle_id = v.id
     ORDER BY kmPerLiter DESC, v.registration_number ASC`
  );

  return rows.map((row) => ({
    vehicleId: row.id,
    registrationNumber: row.registration_number,
    totalDistanceKm: Number(row.totalDistanceKm),
    totalFuelLiters: Number(row.totalFuelLiters),
    kmPerLiter: Number(row.kmPerLiter)
  }));
};

const getVehicleRoi = async () => {
  const rows = await query(
    `SELECT
       v.id,
       v.registration_number,
       COALESCE(f.fuelCost, 0) AS fuelCost,
       COALESCE(m.maintenanceCost, 0) AS maintenanceCost,
       COALESCE(e.otherExpenseCost, 0) AS otherExpenseCost
     FROM vehicles v
     LEFT JOIN (
       SELECT vehicle_id, SUM(cost) AS fuelCost
       FROM fuel_logs
       GROUP BY vehicle_id
     ) f ON f.vehicle_id = v.id
     LEFT JOIN (
       SELECT vehicle_id, SUM(cost) AS maintenanceCost
       FROM maintenance
       GROUP BY vehicle_id
     ) m ON m.vehicle_id = v.id
     LEFT JOIN (
       SELECT vehicle_id, SUM(amount) AS otherExpenseCost
       FROM expenses
       GROUP BY vehicle_id
     ) e ON e.vehicle_id = v.id
     ORDER BY v.registration_number ASC`
  );

  return rows.map((row) => {
    const operatingCost =
      Number(row.fuelCost) + Number(row.maintenanceCost) + Number(row.otherExpenseCost);

    return {
      vehicleId: row.id,
      registrationNumber: row.registration_number,
      fuelCost: Number(row.fuelCost),
      maintenanceCost: Number(row.maintenanceCost),
      otherExpenseCost: Number(row.otherExpenseCost),
      totalOperatingCost: Number(operatingCost.toFixed(2))
    };
  });
};

module.exports = {
  getDashboardSummary,
  getFleetUtilization,
  getFuelEfficiency,
  getVehicleRoi
};
