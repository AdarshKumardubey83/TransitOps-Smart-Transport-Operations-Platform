export const queryKeys = {
  auth: ["auth"],
  dashboard: {
    summary: ["dashboard", "summary"],
    fleetUtilization: ["dashboard", "fleet-utilization"],
    fuelEfficiency: ["dashboard", "fuel-efficiency"],
    vehicleRoi: ["dashboard", "vehicle-roi"]
  },
  filters: ["search", "filters"],
  globalSearch: (term) => ["search", "global", term],
  resourceList: (name, params) => [name, "list", params],
  resourceDetail: (name, id) => [name, "detail", id]
};
