import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAccessToken } from "../../../shared/api/token";
import {
  clearSignedInUser,
  registerOidcRemoval,
  registerOidcSignOut,
  rememberSignedInUser,
  setPageLeave,
} from "../lib/session";
import { SignOutButton, signOut } from "./sign-out";

vi.mock("oidc-client-ts", () => {
  class UserManager {
    events = {
      addSilentRenewError: () => undefined,
      addUserLoaded: () => undefined,
      addUserSignedOut: () => undefined,
      addUserUnloaded: () => undefined,
      removeSilentRenewError: () => undefined,
      removeUserLoaded: () => undefined,
      removeUserSignedOut: () => undefined,
      removeUserUnloaded: () => undefined,
    };

    constructor(settings: unknown) {
      void settings;
    }

    signoutRedirect() {
      return Promise.resolve();
    }
  }

  return { UserManager };
});

const accessToken = "access-marker";
const idToken = "id-marker";

describe("sign-out", () => {
  beforeEach(() => {
    clearSignedInUser();
    registerOidcSignOut(null);
    registerOidcRemoval(null);
    setPageLeave((path) => {
      void path;
    });
  });

  afterEach(() => {
    cleanup();
    registerOidcSignOut(null);
    registerOidcRemoval(null);
    clearSignedInUser();
  });

  it("clears the access token", async () => {
    rememberSignedInUser(accessToken, idToken);

    await signOut();

    expect(getAccessToken()).toBe("");
  });

  it("ends the Cognito Hosted UI session via post_logout /sign-in", async () => {
    const end = vi.fn(() => Promise.resolve());
    registerOidcSignOut(end);

    await signOut();

    expect(end).toHaveBeenCalledOnce();
    const redirectUrl = end.mock.calls[0]?.[0] as string;
    expect(redirectUrl.endsWith("/sign-in")).toBe(true);
    expect(redirectUrl.includes(accessToken)).toBe(false);
    expect(redirectUrl.includes(idToken)).toBe(false);
  });

  it("also removes the local OIDC user after Hosted UI logout returns", async () => {
    const remove = vi.fn(() => Promise.resolve());
    const end = vi.fn(() => Promise.resolve());
    registerOidcRemoval(remove);
    registerOidcSignOut(end);

    await signOut();

    expect(end).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
  });

  it("the destination is /sign-in", async () => {
    const destination = await signOut();

    expect(destination).toBe("/sign-in");
  });

  it("falls back to SPA /sign-in when Hosted UI logout is not wired", async () => {
    rememberSignedInUser(accessToken, idToken);
    let left = "";
    setPageLeave((path) => {
      left = path;
    });

    await signOut();

    expect(left).toBe("/sign-in");
    expect(left.includes(accessToken)).toBe(false);
    expect(left.includes(idToken)).toBe(false);
  });

  it("the button has data-testid sign-out", () => {
    render(createElement(SignOutButton, { onSignOut: () => undefined }));

    const button = screen.getByTestId("sign-out");
    expect(button.tagName).toBe("BUTTON");
    expect(button.closest("nav")).toBeNull();
    expect(button.closest("aside")).toBeNull();
  });
});
