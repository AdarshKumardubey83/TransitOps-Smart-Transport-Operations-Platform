import { axiosInstance } from "./axiosInstance";
import { unwrap } from "../../utils/http";

export const createResourceApi = (resourcePath) => ({
  list: async (params = {}) => unwrap(await axiosInstance.get(resourcePath, { params })),
  getById: async (id) => unwrap(await axiosInstance.get(`${resourcePath}/${id}`)),
  create: async (payload) => unwrap(await axiosInstance.post(resourcePath, payload)),
  update: async (id, payload) => unwrap(await axiosInstance.patch(`${resourcePath}/${id}`, payload)),
  remove: async (id) => unwrap(await axiosInstance.delete(`${resourcePath}/${id}`))
});
