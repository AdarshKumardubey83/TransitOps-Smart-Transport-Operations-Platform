const VEHICLE_STATUS = {
  AVAILABLE: "available",
  ON_TRIP: "on_trip",
  IN_SHOP: "in_shop",
  RETIRED: "retired"
};

const DRIVER_STATUS = {
  AVAILABLE: "available",
  ON_TRIP: "on_trip",
  SUSPENDED: "suspended",
  INACTIVE: "inactive"
};

const TRIP_STATUS = {
  SCHEDULED: "scheduled",
  DISPATCHED: "dispatched",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled"
};

const MAINTENANCE_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  CLOSED: "closed"
};

const MAINTENANCE_TYPE = {
  PREVENTIVE: "preventive",
  CORRECTIVE: "corrective",
  INSPECTION: "inspection",
  EMERGENCY: "emergency"
};

const EXPENSE_CATEGORY = {
  TOLL: "toll",
  REPAIR: "repair",
  PERMIT: "permit",
  SALARY: "salary",
  INSURANCE: "insurance",
  OTHER: "other"
};

module.exports = {
  VEHICLE_STATUS,
  DRIVER_STATUS,
  TRIP_STATUS,
  MAINTENANCE_STATUS,
  MAINTENANCE_TYPE,
  EXPENSE_CATEGORY
};
