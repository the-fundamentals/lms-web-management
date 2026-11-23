import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "react-oidc-context";
import { SignInRoute } from "@/features/auth/components/sign-in-route";
import { signOut } from "@/features/auth/components/sign-out";
import { AppShell } from "@/features/app-shell/components/app-shell";
import { AccountList } from "@/features/accounts/components/account-list";
import { LoadingScreen } from "@/shared/ui/loading-screen";

function AccountsPage() {
  const auth = useAuth();
  const navigate = useNavigate();

  if (auth.isLoading) {
    return <LoadingScreen hint="Connecting to your school account" label="Signing in" />;
  }
  if (!auth.isAuthenticated) return <SignInRoute />;

  return (
    <AppShell
      onSignOut={() => {
        void signOut().then((destination) => {
          void navigate({ to: destination as "/sign-in" });
        });
      }}
      title="Accounts"
    >
      <AccountList />
    </AppShell>
  );
}

export const Route = createFileRoute("/accounts/")({
  component: AccountsPage,
});
