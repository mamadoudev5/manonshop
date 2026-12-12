import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type LogInput = {
  userId?: string | null;
  action: string;
  entity?: string;
  entityId?: string;
  metadata?: Prisma.InputJsonValue;
};

/** Écrit une ligne dans le journal. Une panne du journal ne doit jamais bloquer l'action. */
export async function logEvent(input: LogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        metadata: input.metadata,
      },
    });
  } catch (error) {
    console.error("Échec d'écriture du journal", error);
  }
}

/** Nombre d'événements d'un type donné pour une clé, sur une fenêtre de temps (limitation d'abus). */
export function countRecent(action: string, entityId: string, windowMs: number): Promise<number> {
  return prisma.auditLog.count({
    where: { action, entityId, createdAt: { gte: new Date(Date.now() - windowMs) } },
  });
}