import { Button } from "@/components";
import useLogin from "@/system/features/authentication/useLogin";
import { TRole } from "@/system/lib/types";

const demoRoles: TRole[] = ["admin", "trainer", "maintainer", "member"];

export function DemoLogin() {
  const { demoLogin, isDemoPending } = useLogin();

  return (
    <div className="w-full max-w-[480px] flex flex-col gap-3">
      <p className="text-sm text-center text-gray-secondary">
        Just looking around? Try a demo account.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {demoRoles.map((role) => (
          <Button
            key={role}
            type="button"
            variant="primaryReverse"
            className="h-11"
            disabled={isDemoPending}
            onClick={() => demoLogin(role)}
          >
            {role}
          </Button>
        ))}
      </div>
    </div>
  );
}
