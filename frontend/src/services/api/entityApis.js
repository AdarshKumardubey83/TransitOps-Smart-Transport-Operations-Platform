import { createResourceApi } from "./resourceApi";

export const vehicleApi = createResourceApi("/vehicles");
export const driverApi = createResourceApi("/drivers");
export const fuelLogApi = createResourceApi("/fuel-logs");
export const expenseApi = createResourceApi("/expenses");
export const userApi = createResourceApi("/users");
