import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { getMe, login as loginRequest } from "../services/api/authApi";
import { extractErrorMessage } from "../utils/http";
import { setApiAuthHandlers } from "../services/api/axiosInstance";

const AuthContext = createContext(null);
const STORAGE_KEY = "transitops-auth-token";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(localStorage.getItem(STORAGE_KEY)));

  const clearSession = (showToast = false) => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
    setIsBootstrapping(false);

    if (showToast) {
      toast.error("Your session has expired. Please sign in again.");
    }
  };

  useEffect(() => {
    setApiAuthHandlers({
      tokenGetter: () => localStorage.getItem(STORAGE_KEY),
      unauthorizedHandler: () => clearSession(true)
    });
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      if (!token) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const response = await getMe();
        setUser(response.data);
      } catch (error) {
        clearSession();
      } finally {
        setIsBootstrapping(false);
      }
    };

    bootstrap();
  }, [token]);

  const login = async (payload) => {
    const response = await loginRequest(payload);
    localStorage.setItem(STORAGE_KEY, response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    toast.success(`Welcome back, ${response.data.user.fullName.split(" ")[0]}`);
    return response.data.user;
  };

  const logout = () => {
    clearSession();
    toast.success("Signed out successfully");
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isBootstrapping,
      login,
      logout,
      setUser,
      extractErrorMessage
    }),
    [token, user, isBootstrapping]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
