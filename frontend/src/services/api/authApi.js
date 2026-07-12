import { axiosInstance } from "./axiosInstance";
import { unwrap } from "../../utils/http";

export const login = async (payload) => unwrap(await axiosInstance.post("/auth/login", payload));
export const register = async (payload) => unwrap(await axiosInstance.post("/auth/register", payload));
export const verifyRegisterOtp = async (payload) => unwrap(await axiosInstance.post("/auth/register/verify", payload));
export const getMe = async () => unwrap(await axiosInstance.get("/auth/me"));
export const changePassword = async (payload) => unwrap(await axiosInstance.patch("/auth/change-password", payload));
