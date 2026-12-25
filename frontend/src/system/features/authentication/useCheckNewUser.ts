import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";

import apiCheckNewUser from "@/system/services/users/apiCheckNewUser";

function useCheckNewUser(enabled: boolean) {
  const { isPending, data, error } = useQuery<
    { passwordSet: boolean },
    AxiosError
  >({
    queryFn: () => apiCheckNewUser(),
    queryKey: ["currentUser"],
    enabled,
  });

  return { isPending, data, error };
}

export default useCheckNewUser;
