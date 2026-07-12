import { axiosInstance } from "./axiosInstance";
import { unwrap } from "../../utils/http";

export const searchApi = {
  global: async (term) => unwrap(await axiosInstance.get("/search/global", { params: { term } })),
  filters: async () => unwrap(await axiosInstance.get("/search/filters"))
};
