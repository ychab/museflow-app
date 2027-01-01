import { useTranslation } from "react-i18next";

import { PendingButton } from "../../ui/PendingButton.tsx";
import { useLogout } from "./data/useLogout.ts";

type Props = { kind: "ghost" | "text"; className?: string };

export function LogoutButton({ kind, className = "" }: Props) {
  const { t } = useTranslation();
  const { logOut, isPending } = useLogout();

  return (
    <PendingButton kind={kind} isPending={isPending} onClick={() => logOut()} className={className}>
      {t("account.logout")}
    </PendingButton>
  );
}
