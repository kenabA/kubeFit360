import { useState } from "react";
import { Button } from "@/components";
import { ThemedDialog } from "@/components/dialog/Dialog";
import useLogin from "@/system/features/authentication/useLogin";
import { TRole } from "@/system/lib/types";

const demoRoles: TRole[] = ["admin", "trainer", "maintainer", "member"];

export function DemoLogin() {
  const { demoLogin, isDemoPending } = useLogin();
  const [selectedRole, setSelectedRole] = useState<TRole>("admin");
  const [openDialog, setOpenDialog] = useState<boolean>(false);

  function handleSelectRole(role: TRole) {
    setSelectedRole(role);
    setOpenDialog(true);
  }

  return (
    <>
      <div className="absolute">
        <ThemedDialog
          theme="info"
          title="Shared Demo Account"
          message="Other visitors use this demo too, so the data may change while you are looking around. That is completely normal. Everything is reset each night, so please do not enter any personal details."
          ctaText="Continue"
          mutationFn={() => demoLogin(selectedRole)}
          isPending={isDemoPending}
          dialogOpen={openDialog}
          setDialogOpen={setOpenDialog}
        />
      </div>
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
              onClick={() => handleSelectRole(role)}
            >
              {role}
            </Button>
          ))}
        </div>
      </div>
    </>
  );
}
