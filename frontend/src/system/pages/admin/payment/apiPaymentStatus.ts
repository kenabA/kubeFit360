import { API_ROUTES } from "@/config/apiRoutes";
import { _axios } from "@/config/axios";
import { AxiosError } from "axios";

async function apiPaymentStatus(data: string): Promise<any> {
  try {
    const response = await _axios.post(`${API_ROUTES.USER.PAYMENT_STATUS}`, {
      data,
    });
    return response;
  } catch (err) {
    const backendError = err as AxiosError<any>;
    // Already verified, which happens when the page is opened again
    if (backendError.response?.status === 409) return null;
    throw new Error(
      backendError?.response?.data.message || backendError.message
    );
  }
}

export default apiPaymentStatus;

// 1. LOGIN USR ONCE COMPLEED
