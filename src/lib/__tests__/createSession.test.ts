import { test, expect, beforeEach, vi, describe, afterEach } from "vitest";

// Mock server-only first
vi.mock("server-only", () => ({}));

// Mock next/headers
vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

// Mock jose with proper chainable mock
vi.mock("jose", () => {
  const mockChain = {
    setProtectedHeader: vi.fn().mockReturnThis(),
    setExpirationTime: vi.fn().mockReturnThis(),
    setIssuedAt: vi.fn().mockReturnThis(),
    sign: vi.fn().mockResolvedValue("mock-jwt-token"),
  };

  return {
    SignJWT: vi.fn(() => mockChain),
    jwtVerify: vi.fn(),
  };
});

import { createSession } from "@/lib/auth";
import { cookies } from "next/headers";

describe("createSession", () => {
  let mockCookieStore: {
    set: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockCookieStore = {
      set: vi.fn(),
    };

    vi.mocked(cookies).mockResolvedValue(mockCookieStore as any);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("creates a session with correct userId and email", async () => {
    const userId = "user-123";
    const email = "test@example.com";

    await createSession(userId, email);

    expect(cookies).toHaveBeenCalled();
    expect(mockCookieStore.set).toHaveBeenCalled();
  });

  test("sets cookie with name 'auth-token'", async () => {
    await createSession("user-123", "test@example.com");

    const [cookieName] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(cookieName).toBe("auth-token");
  });

  test("sets httpOnly flag to true", async () => {
    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(options.httpOnly).toBe(true);
  });

  test("sets sameSite to 'lax'", async () => {
    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(options.sameSite).toBe("lax");
  });

  test("sets path to '/'", async () => {
    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(options.path).toBe("/");
  });

  test("sets secure flag to true in production", async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";

    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(options.secure).toBe(true);

    process.env.NODE_ENV = originalEnv;
  });

  test("sets secure flag to false in development", async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "development";

    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(options.secure).toBe(false);

    process.env.NODE_ENV = originalEnv;
  });

  test("sets secure flag to false in test environment", async () => {
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "test";

    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(options.secure).toBe(false);

    process.env.NODE_ENV = originalEnv;
  });

  test("sets expiration to 7 days from now", async () => {
    const beforeTime = Date.now();
    const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;

    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];
    const expiresAtTime = new Date(options.expires).getTime();

    expect(expiresAtTime).toBeGreaterThanOrEqual(beforeTime + sevenDaysInMs);
    expect(expiresAtTime).toBeLessThanOrEqual(
      beforeTime + sevenDaysInMs + 2000
    );
  });

  test("token is set from JWT signing", async () => {
    await createSession("user-123", "test@example.com");

    const [, token] = vi.mocked(mockCookieStore.set).mock.calls[0];
    expect(token).toBe("mock-jwt-token");
  });

  test("calls cookies() function to get cookie store", async () => {
    await createSession("user-123", "test@example.com");

    expect(cookies).toHaveBeenCalledTimes(1);
  });

  test("calls cookieStore.set() exactly once", async () => {
    await createSession("user-123", "test@example.com");

    expect(mockCookieStore.set).toHaveBeenCalledTimes(1);
  });

  test("creates session with different userIds", async () => {
    const userIds = ["user-1", "user-2", "admin-123"];

    for (const userId of userIds) {
      vi.clearAllMocks();
      vi.mocked(cookies).mockResolvedValue(mockCookieStore as any);

      await createSession(userId, "test@example.com");

      expect(mockCookieStore.set).toHaveBeenCalled();
    }
  });

  test("creates session with special characters in email", async () => {
    const specialEmails = [
      "user+tag@example.com",
      "user.name@example.co.uk",
      "user_name@example.com",
    ];

    for (const email of specialEmails) {
      vi.clearAllMocks();
      vi.mocked(cookies).mockResolvedValue(mockCookieStore as any);

      await createSession("user-123", email);

      expect(mockCookieStore.set).toHaveBeenCalled();
    }
  });

  test("creates session with long userId", async () => {
    const longUserId = "user-" + "a".repeat(100);

    await createSession(longUserId, "test@example.com");

    expect(mockCookieStore.set).toHaveBeenCalled();
  });

  test("cookie options contain all required security properties", async () => {
    await createSession("user-123", "test@example.com");

    const [, , options] = vi.mocked(mockCookieStore.set).mock.calls[0];

    expect(options).toHaveProperty("httpOnly");
    expect(options).toHaveProperty("secure");
    expect(options).toHaveProperty("sameSite");
    expect(options).toHaveProperty("expires");
    expect(options).toHaveProperty("path");
  });

  test("returns undefined (void function)", async () => {
    const result = await createSession("user-123", "test@example.com");

    expect(result).toBeUndefined();
  });
});
