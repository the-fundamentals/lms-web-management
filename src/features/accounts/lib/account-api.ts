import { getAllAccounts } from "@/generated/sdk.gen";
import type { AccountFilter, AccountProfileResponse } from "@/generated/types.gen";

export const DEFAULT_ACCOUNT_PAGE_SIZE = 20;
export const accountsQueryKey = ["accounts"] as const;

export type AccountRow = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdDate: string;
  lastModifiedDate: string;
  avatarKey?: string;
};

export function mapAccountRow(account: AccountProfileResponse): AccountRow {
  return {
    id: account.id,
    email: account.email,
    firstName: account.firstName,
    lastName: account.lastName,
    createdDate: account.createdDate,
    lastModifiedDate: account.lastModifiedDate,
    ...(account.avatarKey ? { avatarKey: account.avatarKey } : {}),
  };
}

export function accountDisplayName(account: Pick<AccountRow, "firstName" | "lastName">): string {
  return `${account.firstName} ${account.lastName}`.trim();
}

/**
 * Email `like` only when query is non-empty — OpenAPI filter arrays AND;
 * multi-field would over-constrain (same rule as member add search).
 */
export function accountListFilter(query: string, page = 0): AccountFilter {
  const trimmed = query.trim();
  const base: AccountFilter = {
    page,
    size: DEFAULT_ACCOUNT_PAGE_SIZE,
    sortBy: "email",
    sortDirection: "ASC",
  };
  if (trimmed.length === 0) return base;
  return {
    ...base,
    filters: [{ field: "email", operator: "like", value: trimmed }],
  };
}

export async function listAccounts(query: string, page = 0): Promise<AccountRow[]> {
  const result = await getAllAccounts({
    body: accountListFilter(query, page),
    throwOnError: true,
  });
  return (result.data ?? []).map(mapAccountRow);
}
