import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import {
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  authenticateUser,
  registerUser,
} from "@/services/auth.service";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

describe("auth helpers & service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("hashes and verifies passwords correctly", async () => {
    const hash = await hashPassword("secret123");
    expect(hash).not.toBe("secret123");
    expect(await verifyPassword("secret123", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens", async () => {
    const token = await signSessionToken({
      userId: "user-1",
      email: "budi@kampus.ac.id",
      name: "Budi",
      timezone: "Asia/Jakarta",
    });

    const payload = await verifySessionToken(token);
    expect(payload).toEqual({
      userId: "user-1",
      email: "budi@kampus.ac.id",
      name: "Budi",
      timezone: "Asia/Jakarta",
    });

    expect(await verifySessionToken("invalid.token.here")).toBeNull();
  });

  it("throws EmailAlreadyExistsError when registering duplicate email", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: "existing-id" });

    await expect(
      registerUser({
        name: "Budi",
        email: "budi@kampus.ac.id",
        password: "password123",
      })
    ).rejects.toThrow(EmailAlreadyExistsError);
  });

  it("creates user and returns safe DTO without passwordHash", async () => {
    const now = new Date();
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: "user-1",
      name: "Budi",
      email: "budi@kampus.ac.id",
      passwordHash: "hashed",
      timezone: "Asia/Jakarta",
      createdAt: now,
      updatedAt: now,
    });

    const user = await registerUser({
      name: "Budi",
      email: "budi@kampus.ac.id",
      password: "password123",
    });

    expect(user).toEqual({
      id: "user-1",
      name: "Budi",
      email: "budi@kampus.ac.id",
      timezone: "Asia/Jakarta",
      createdAt: now,
    });
    expect("passwordHash" in user).toBe(false);
  });

  it("throws InvalidCredentialsError for unknown user or wrong password", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    await expect(
      authenticateUser({ email: "none@kampus.ac.id", password: "password123" })
    ).rejects.toThrow(InvalidCredentialsError);

    const hash = await hashPassword("correct123");
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Budi",
      email: "budi@kampus.ac.id",
      passwordHash: hash,
      timezone: "Asia/Jakarta",
      createdAt: new Date(),
    });

    await expect(
      authenticateUser({ email: "budi@kampus.ac.id", password: "wrong123" })
    ).rejects.toThrow(InvalidCredentialsError);
  });
});
