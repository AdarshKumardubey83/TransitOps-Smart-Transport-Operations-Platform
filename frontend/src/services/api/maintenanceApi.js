import { axiosInstance } from "./axiosInstance";
import { unwrap } from "../../utils/http";
import { createResourceApi } from "./resourceApi";

const baseApi = createResourceApi("/maintenance");

export const maintenanceApi = {
  ...baseApi,
  close: async (id, payload) => unwrap(await axiosInstance.post(`/maintenance/${id}/close`, payload))
};
