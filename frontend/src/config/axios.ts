import axios, { AxiosError } from "axios";
import { store } from "@/system/stores/authStore";
import { API_ROUTES } from "./apiRoutes";
import { ROUTES } from "./appRoutes";

export const _axios = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// If the session is no longer valid, clear it and go back to the login page.
// A 401 from these two only means that the password was wrong
const passwordRoutes = [API_ROUTES.AUTH.LOGIN, API_ROUTES.USER.UPDATE_PASSWORD];

_axios.interceptors.response.use(undefined, (error: AxiosError) => {
  const isSessionInvalid =
    error.response?.status === 401 &&
    !passwordRoutes.includes(error.config?.url ?? "");

  if (isSessionInvalid) {
    store.tokenObject.set({ auth: null, userState: null });
    localStorage.clear();
    window.location.replace(ROUTES.LOGIN);
    // The page is about to change, so there is no need to show an error
    return new Promise(() => {});
  }

  return Promise.reject(error);
});
