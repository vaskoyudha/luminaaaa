/** @jest-environment node */

import {
  AuthError,
  consumeAttempt,
  resetThrottledKeys,
} from "@/lib/auth/accounts";
import { authDatabase } from "@/lib/auth/database";

jest.mock("server-only", () => ({}), { virtual: true });
jest.mock("@/lib/auth/database", () => ({
  authDatabase: jest.fn(),
}));

describe("consumeAttempt in-memory circuit-breaker", () => {
  const mockQuery = jest.fn();

  beforeEach(() => {
    resetThrottledKeys();
    mockQuery.mockReset();
    jest.mocked(authDatabase).mockReturnValue({
      query: mockQuery,
    } as never);
  });

  it("passes when count is within the limit", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ count: 3 }] });
    await expect(consumeAttempt("test-key", 5, 60000)).resolves.toBeUndefined();
    expect(mockQuery).toHaveBeenCalledTimes(1);
  });

  it("fast-rejects subsequent requests in-memory without querying DB when rate-limited", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ count: 6 }] });

    // First attempt exceeds limit -> queries DB, sets in-memory breaker, throws AuthError
    await expect(consumeAttempt("flood-ip", 5, 60000)).rejects.toBeInstanceOf(
      AuthError,
    );
    expect(mockQuery).toHaveBeenCalledTimes(1);

    // Second attempt within window -> rejected instantly in-memory, zero DB queries!
    await expect(consumeAttempt("flood-ip", 5, 60000)).rejects.toBeInstanceOf(
      AuthError,
    );
    expect(mockQuery).toHaveBeenCalledTimes(1); // Still 1, DB was not touched!

    // Third attempt -> still zero additional DB queries!
    await expect(consumeAttempt("flood-ip", 5, 60000)).rejects.toBeInstanceOf(
      AuthError,
    );
    expect(mockQuery).toHaveBeenCalledTimes(1);
  });

  it("queries the DB again once throttled keys are reset", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ count: 6 }] });
    await expect(consumeAttempt("reset-ip", 5, 60000)).rejects.toBeInstanceOf(
      AuthError,
    );
    expect(mockQuery).toHaveBeenCalledTimes(1);

    resetThrottledKeys();

    mockQuery.mockResolvedValueOnce({ rows: [{ count: 1 }] });
    await expect(consumeAttempt("reset-ip", 5, 60000)).resolves.toBeUndefined();
    expect(mockQuery).toHaveBeenCalledTimes(2);
  });
});
