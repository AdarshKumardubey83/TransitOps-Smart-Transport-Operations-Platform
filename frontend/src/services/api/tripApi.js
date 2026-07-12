import { axiosInstance } from "./axiosInstance";
import { unwrap } from "../../utils/http";
import { createResourceApi } from "./resourceApi";

const baseApi = createResourceApi("/trips");

export const tripApi = {
  ...baseApi,
  dispatch: async (id) => unwrap(await axiosInstance.post(`/trips/${id}/dispatch`)),
  complete: async (id, payload) => unwrap(await axiosInstance.post(`/trips/${id}/complete`, payload)),
  cancel: async (id, payload) => unwrap(await axiosInstance.post(`/trips/${id}/cancel`, payload))
};
