import { axiosInstance } from "./axiosInstance";
import { unwrap } from "../../utils/http";

export const dashboardApi = {
  summary: async () => unwrap(await axiosInstance.get("/dashboard/summary")),
  fleetUtilization: async () => unwrap(await axiosInstance.get("/dashboard/fleet-utilization")),
  fuelEfficiency: async () => unwrap(await axiosInstance.get("/dashboard/fuel-efficiency")),
  vehicleRoi: async () => unwrap(await axiosInstance.get("/dashboard/vehicle-roi"))
};
