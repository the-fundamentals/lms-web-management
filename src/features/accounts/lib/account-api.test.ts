import { beforeEach, describe, expect, it, vi } from "vitest";
import { accountDisplayName, accountListFilter, listAccounts, mapAccountRow } from "./account-api";

vi.mock("@/generated/sdk.gen", () => ({
  getAllAccounts: vi.fn(),
}));

import { getAllAccounts } from "@/generated/sdk.gen";

const profile = {
  id: "a1111111-1111-4111-8111-111111111111",
  cognitoSub: "sub-1",
  email: "ada@example.com",
  firstName: "Ada",
  lastName: "Lovelace",
  avatarKey: "public/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  createdDate: "2026-01-02T03:04:05Z",
  lastModifiedDate: "2026-01-03T03:04:05Z",
};

describe("accountListFilter", () => {
  it("pages without filters when query is blank", () => {
    expect(accountListFilter("  ")).toEqual({
      page: 0,
      size: 20,
      sortBy: "email",
      sortDirection: "ASC",
    });
  });

  it("searches email with like when query is set", () => {
    expect(accountListFilter("ada@", 1)).toEqual({
      page: 1,
      size: 20,
      sortBy: "email",
      sortDirection: "ASC",
      filters: [{ field: "email", operator: "like", value: "ada@" }],
    });
  });
});

describe("mapAccountRow / display name", () => {
  it("maps profile fields and optional avatar", () => {
    expect(mapAccountRow(profile)).toEqual({
      id: profile.id,
      email: profile.email,
      firstName: "Ada",
      lastName: "Lovelace",
      createdDate: profile.createdDate,
      lastModifiedDate: profile.lastModifiedDate,
      avatarKey: profile.avatarKey,
    });
    expect(accountDisplayName(profile)).toBe("Ada Lovelace");
  });
});

describe("listAccounts", () => {
  beforeEach(() => {
    vi.mocked(getAllAccounts).mockReset();
  });

  it("posts the filter body and maps rows", async () => {
    vi.mocked(getAllAccounts).mockResolvedValue({
      data: [profile],
      request: new Request("http://x"),
      response: new Response(),
    });
    await expect(listAccounts("ada")).resolves.toEqual([mapAccountRow(profile)]);
    expect(getAllAccounts).toHaveBeenCalledWith({
      body: accountListFilter("ada", 0),
      throwOnError: true,
    });
  });
});
