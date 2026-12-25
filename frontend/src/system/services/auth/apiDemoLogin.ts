import { API_ROUTES } from "@/config/apiRoutes";

import { _axios } from "@/config/axios";
import { AxiosError } from "axios";

import { TUserDetails } from "@/system/stores/user/types";
import { TAuthApiResponse, TRole } from "@/system/lib/types";

const apiDemoLogin = async (
  role: TRole
): Promise<TAuthApiResponse<TUserDetails>> => {
  try {
    const res = await _axios.post(API_ROUTES.AUTH.DEMO_LOGIN, { role });
    return res.data;
  } catch (err) {
    const backendError = err as AxiosError<{ message: string }>;
    throw new Error(
      backendError?.response?.data.message || backendError.message
    );
  }
};

export default apiDemoLogin;
