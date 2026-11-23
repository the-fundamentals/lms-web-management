import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/shared/lib/cn";
import { civilDateInGmt7 } from "@/shared/lib/gmt7";
import { publicAssetUrl } from "@/shared/lib/public-asset-url";
import { RequestStatus } from "@/shared/ui/request-status";
import {
  accountDisplayName,
  accountsQueryKey,
  DEFAULT_ACCOUNT_PAGE_SIZE,
  listAccounts,
  type AccountRow,
} from "../lib/account-api";

function useDebouncedValue(value: string, ms: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

function AccountAvatar({ account }: { account: AccountRow }) {
  const src = publicAssetUrl(account.avatarKey);
  const initials = `${account.firstName.slice(0, 1)}${account.lastName.slice(0, 1)}`.toUpperCase();
  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-primary">
      {src ? (
        <img alt="" className="size-full object-cover" src={src} />
      ) : (
        <span className="type-secondary font-medium">{initials}</span>
      )}
    </span>
  );
}

function AccountRowCard({ account }: { account: AccountRow }) {
  let created = "—";
  try {
    created = civilDateInGmt7(account.createdDate);
  } catch {
    created = "—";
  }
  return (
    <li
      className={cn(
        "flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3.5 text-card-foreground shadow-sm",
        "ring-1 ring-primary/5",
      )}
      data-testid={`account-row-${account.id}`}
    >
      <AccountAvatar account={account} />
      <span className="min-w-0 flex-1">
        <span className="type-body truncate text-foreground">{accountDisplayName(account)}</span>
        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 type-secondary text-muted-foreground">
          <span className="truncate">{account.email}</span>
          <span>Joined {created}</span>
        </span>
      </span>
    </li>
  );
}

/**
 * Admin account directory — list/search via POST /admin/account/query.
 * Browse-only: OpenAPI has no admin edit/delete profile ops.
 */
export function AccountList() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const debounced = useDebouncedValue(query, 300);

  useEffect(() => {
    setPage(0);
  }, [debounced]);

  const accountsQuery = useQuery({
    queryKey: [...accountsQueryKey, debounced, page],
    queryFn: () => listAccounts(debounced, page),
  });

  const rows = accountsQuery.data ?? [];
  const mayHaveMore = rows.length >= DEFAULT_ACCOUNT_PAGE_SIZE;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6" data-testid="account-list">
      <header className="flex flex-col gap-2">
        <h2 className="type-page text-foreground">Accounts</h2>
        <p className="type-secondary text-muted-foreground">
          Search account profiles by email. Browse-only — no admin edit in this API.
        </p>
      </header>

      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          aria-label="Search accounts by email"
          className="pl-9"
          data-testid="account-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by email"
          value={query}
        />
      </div>

      <RequestStatus
        error={accountsQuery.error}
        onRetry={() => {
          void accountsQuery.refetch();
        }}
        status={
          accountsQuery.isPending ? "pending" : accountsQuery.isError ? "error" : "success"
        }
        title="Could not load accounts"
      >
        {rows.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center"
            data-testid="account-list-empty"
          >
            <Users aria-hidden className="size-8 text-muted-foreground" strokeWidth={1.5} />
            <p className="type-body text-foreground">No accounts found</p>
            <p className="type-secondary text-muted-foreground">
              {debounced.trim()
                ? "Try a different email fragment."
                : "No profiles returned for this page."}
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {rows.map((account) => (
              <AccountRowCard account={account} key={account.id} />
            ))}
          </ul>
        )}
      </RequestStatus>

      {(page > 0 || mayHaveMore) && !accountsQuery.isPending && !accountsQuery.error ? (
        <div className="flex items-center justify-between gap-3">
          <Button
            data-testid="account-page-prev"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            type="button"
            variant="outline"
          >
            Previous
          </Button>
          <span className="type-secondary text-muted-foreground" data-testid="account-page-label">
            Page {page + 1}
          </span>
          <Button
            data-testid="account-page-next"
            disabled={!mayHaveMore}
            onClick={() => setPage((p) => p + 1)}
            type="button"
            variant="outline"
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
