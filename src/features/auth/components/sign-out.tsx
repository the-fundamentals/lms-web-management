import { Button } from "@/components/ui/button";
import {
  clearSignedInUser,
  endOidcSessionAt,
  leaveFor,
  removeLocalOidcUser,
  signInUrl,
} from "../lib/session";

/**
 * End Cognito Hosted UI session (signoutRedirect), then ensure local state is
 * clean. Hosted UI logout clears the Cognito cookie so the next sign-in shows
 * the login form instead of silent SSO.
 *
 * Trade-off: signoutRedirect navigates away to Cognito; removeLocalOidcUser +
 * leaveFor only run when that redirect is not wired (tests / missing bridge).
 */
export async function signOut(): Promise<string> {
  clearSignedInUser();
  const destination = "/sign-in";
  await endOidcSessionAt(signInUrl());
  await removeLocalOidcUser();
  leaveFor(destination);
  return destination;
}

export function SignOutButton({
  className,
  disabled,
  onSignOut,
  variant = "default",
}: {
  className?: string;
  disabled?: boolean;
  onSignOut: () => void;
  variant?: "default" | "outline" | "ghost" | "secondary" | "destructive" | "link";
}) {
  return (
    <Button
      className={className}
      data-testid="sign-out"
      disabled={disabled}
      onClick={onSignOut}
      type="button"
      variant={variant}
    >
      Sign out
    </Button>
  );
}
