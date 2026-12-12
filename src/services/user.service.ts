import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { Prisma, type Role } from "@prisma/client";
import { countRecent, logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import type { AddressInput } from "@/validators/user.schema";

const BCRYPT_ROUNDS = 12;
const MAX_FAILED_LOGINS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const MAX_ADDRESSES = 10;

const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

export type AuthUser = { id: string; email: string; name: string | null; role: Role };

/** Vérifie e-mail + mot de passe. Bloque après 5 échecs en 15 minutes pour la même adresse. */
export async function verifyCredentials(email: string, password: string): Promise<AuthUser | null> {
  const failures = await countRecent("login_failed", email, LOGIN_WINDOW_MS);
  if (failures >= MAX_FAILED_LOGINS) return null;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.passwordHash || !user.isActive) {
    // Même durée de calcul qu'un vrai test, pour ne pas révéler si le compte existe.
    await bcrypt.hash(password, BCRYPT_ROUNDS);
    await logEvent({ action: "login_failed", entity: "email", entityId: email });
    return null;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await logEvent({ userId: user.id, action: "login_failed", entity: "email", entityId: email });
    return null;
  }

  await logEvent({ userId: user.id, action: "login", entity: "user", entityId: user.id });
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ ok: true; userId: string } | { ok: false; reason: "EMAIL_TAKEN" }> {
  const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existing) return { ok: false, reason: "EMAIL_TAKEN" };

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  try {
    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, passwordHash },
    });
    await logEvent({ userId: user.id, action: "register", entity: "user", entityId: user.id });
    return { ok: true, userId: user.id };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, reason: "EMAIL_TAKEN" };
    }
    throw error;
  }
}

export function getProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, phone: true, passwordHash: true },
  });
}

export async function updateProfile(userId: string, data: { name: string; phone: string }) {
  await prisma.user.update({
    where: { id: userId },
    data: { name: data.name, phone: data.phone === "" ? null : data.phone },
  });
  await logEvent({ userId, action: "profile_updated", entity: "user", entityId: userId });
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<"OK" | "NO_PASSWORD" | "WRONG_PASSWORD"> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!user?.passwordHash) return "NO_PASSWORD";

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return "WRONG_PASSWORD";

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  await logEvent({ userId, action: "password_changed", entity: "user", entityId: userId });
  return "OK";
}

/** Crée un jeton de réinitialisation (valable 1 h). Seul son hash est stocké. Renvoie null si pas de compte. */
export async function createPasswordResetToken(email: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, isActive: true } });
  if (!user || !user.isActive) return null;

  const token = crypto.randomBytes(32).toString("hex");
  await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    }),
  ]);
  return token;
}

export async function resetPasswordWithToken(token: string, newPassword: string): Promise<boolean> {
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!record || record.usedAt || record.expiresAt < new Date()) return false;

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId, usedAt: null } }),
  ]);
  await logEvent({ userId: record.userId, action: "password_reset", entity: "user", entityId: record.userId });
  return true;
}

// ───────── Adresses ─────────

export function listAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

export async function createAddress(userId: string, data: AddressInput): Promise<{ ok: boolean }> {
  const count = await prisma.address.count({ where: { userId } });
  if (count >= MAX_ADDRESSES) return { ok: false };
  await prisma.address.create({ data: { ...data, userId, isDefault: count === 0 } });
  return { ok: true };
}

export async function deleteAddress(userId: string, id: string) {
  await prisma.address.deleteMany({ where: { id, userId } });
}

export async function setDefaultAddress(userId: string, id: string) {
  const owned = await prisma.address.findFirst({ where: { id, userId }, select: { id: true } });
  if (!owned) return;
  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
    prisma.address.update({ where: { id }, data: { isDefault: true } }),
  ]);
}