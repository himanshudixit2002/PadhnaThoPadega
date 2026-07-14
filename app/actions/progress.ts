"use server";

import { prisma } from "@/lib/db";

export async function ensureUser(firebaseUid: string, email?: string | null, displayName?: string | null) {
  if (!firebaseUid) throw new Error("Missing firebaseUid");
  return prisma.user.upsert({
    where: { firebaseUid },
    update: {
      email: email ?? undefined,
      displayName: displayName ?? undefined,
    },
    create: {
      firebaseUid,
      email: email ?? undefined,
      displayName: displayName ?? undefined,
    },
    select: { id: true },
  });
}

export async function loadProgress(firebaseUid: string, problemSlug: string) {
  if (!firebaseUid) return null;
  const user = await prisma.user.findUnique({ where: { firebaseUid } });
  if (!user) return null;
  const progress = await prisma.problemProgress.findUnique({
    where: { userId_problemSlug: { userId: user.id, problemSlug } },
  });
  return progress
    ? { stepIndex: progress.stepIndex, completed: progress.completed }
    : null;
}

export async function saveProgress(
  firebaseUid: string,
  problemSlug: string,
  stepIndex: number,
  completed: boolean,
) {
  if (!firebaseUid) return;
  const user = await prisma.user.findUnique({ where: { firebaseUid } });
  if (!user) return;
  await prisma.problemProgress.upsert({
    where: { userId_problemSlug: { userId: user.id, problemSlug } },
    update: { stepIndex, completed, lastViewedAt: new Date() },
    create: { userId: user.id, problemSlug, stepIndex, completed },
  });
}
