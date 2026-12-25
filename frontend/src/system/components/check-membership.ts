import { useEffect } from "react";
import useUserStore from "../stores/user/useUserStore";
import useCheckMembership from "../features/authentication/useCheckMembership";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import { TUserDetails } from "../stores/user/types";

const CheckMembership = () => {
  const user = useAuthUser<TUserDetails>();
  const { data, isPending } = useCheckMembership(user?.role === "member");

  const setSubscriptionStatus = useUserStore(
    (state) => state.setSubscriptionExpired
  );

  useEffect(() => {
    if (!isPending && typeof data?.membershipExpired === "boolean") {
      setSubscriptionStatus(data.membershipExpired);
    }
  }, [data, isPending]);
  return null;
};

export default CheckMembership;
