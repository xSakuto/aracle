import { signOut } from "@/app/login/actions";
import Avatar from "@/components/dashboard/ui/Avatar";
import Icon from "@/components/dashboard/ui/Icon";
import { Bone } from "@/components/dashboard/ui/Skeleton";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";
import type { Account } from "@/lib/dashboard/types";

/** Wer eingeloggt ist, unten in der Seitenleiste. */
export default function AccountBox({ account }: { account: Account | null }) {
  return (
    <>
      <div className="flex h-10 items-center gap-3 pl-5 pr-3">
        {account ? (
          <>
            <Avatar name={account.name} photo={account.photo} accent={account.accent} size={34} />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium">{account.name}</p>
              <p className="mt-0.5 truncate text-[0.8125rem] text-muted">{account.detail}</p>
            </div>
            <form action={signOut}>
              <SubmitButton className="dash-icon-btn !h-10 !w-10 disabled:opacity-50" busy={<Icon name="logout" />} label="Abmelden">
                <Icon name="logout" />
              </SubmitButton>
            </form>
          </>
        ) : (
          <>
            <Bone className="h-9 w-9 shrink-0 !rounded-full" />
            <div>
              <Bone className="h-3.5 w-24" />
              <Bone className="mt-2 h-3 w-32" />
            </div>
          </>
        )}
      </div>
    </>
  );
}
