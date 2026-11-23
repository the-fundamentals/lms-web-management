import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountList } from "./account-list";

const listAccounts = vi.hoisted(() => vi.fn());

vi.mock("../lib/account-api", async () => {
  const actual = await vi.importActual<typeof import("../lib/account-api")>("../lib/account-api");
  return {
    ...actual,
    listAccounts: (...args: unknown[]) => listAccounts(...args),
  };
});

function wrap(node: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}

const row = {
  id: "a1111111-1111-4111-8111-111111111111",
  email: "ada@example.com",
  firstName: "Ada",
  lastName: "Lovelace",
  createdDate: "2026-01-02T03:04:05Z",
  lastModifiedDate: "2026-01-03T03:04:05Z",
};

describe("AccountList", () => {
  beforeEach(() => {
    listAccounts.mockReset();
    listAccounts.mockResolvedValue([row]);
  });

  afterEach(() => {
    cleanup();
  });

  it("renders account rows from the query", async () => {
    wrap(<AccountList />);
    await waitFor(() => {
      expect(screen.getByTestId(`account-row-${row.id}`).textContent).toContain("Ada Lovelace");
    });
    expect(screen.getByTestId(`account-row-${row.id}`).textContent).toContain("ada@example.com");
    expect(listAccounts).toHaveBeenCalledWith("", 0);
  });

  it("shows empty state when no rows", async () => {
    listAccounts.mockResolvedValue([]);
    wrap(<AccountList />);
    await waitFor(() => {
      expect(screen.getByTestId("account-list-empty")).toBeTruthy();
    });
  });
});
