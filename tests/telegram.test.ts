import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    telegramAdmin: { findUnique: vi.fn() },
    order: { findUnique: vi.fn(async () => null), findMany: vi.fn(async () => []) },
  },
}));
vi.mock("@/lib/telegram", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/telegram")>();
  return {
    ...actual,
    sendMessage: vi.fn(async () => ({ message_id: 1 })),
    editMessageText: vi.fn(async () => null),
    answerCallbackQuery: vi.fn(async () => null),
  };
});
vi.mock("@/services/order-status.service", () => ({
  changeOrderStatus: vi.fn(async () => ({ ok: true })),
}));

import { prisma } from "@/lib/prisma";
import { answerCallbackQuery, sendMessage } from "@/lib/telegram";
import { handleUpdate } from "@/services/telegram-bot.service";
import { orderKeyboard } from "@/services/telegram-format";
import { changeOrderStatus } from "@/services/order-status.service";

const findAdmin = vi.mocked(prisma.telegramAdmin.findUnique);
const ORDER = "MS-261213-ABCDE";

function message(text: string, chatId = 111, type = "private") {
  return { update_id: 1, message: { message_id: 1, chat: { id: chatId, type }, text } };
}
function callback(data: string, chatId = 111) {
  return {
    update_id: 2,
    callback_query: { id: "cb1", data, message: { message_id: 9, chat: { id: chatId, type: "private" } } },
  };
}
const asAdmin = (active: boolean) => findAdmin.mockResolvedValue({ isActive: active } as never);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("bot Telegram : accès", () => {
  it("ignore un inconnu, sauf pour lui donner son identifiant sur /start", async () => {
    findAdmin.mockResolvedValue(null);
    await handleUpdate(message("/orders"));
    expect(sendMessage).not.toHaveBeenCalled();

    await handleUpdate(message("/start"));
    expect(sendMessage).toHaveBeenCalledTimes(1);
    expect(vi.mocked(sendMessage).mock.calls[0]?.[1]).toContain("Accès réservé");
  });

  it("ignore un admin désactivé", async () => {
    asAdmin(false);
    await handleUpdate(message("/orders"));
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("ne répond pas dans un groupe", async () => {
    asAdmin(true);
    await handleUpdate(message("/help", 111, "group"));
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("répond à un admin actif", async () => {
    asAdmin(true);
    await handleUpdate(message("/help"));
    expect(sendMessage).toHaveBeenCalledTimes(1);
  });

  it("refuse les boutons à un non-admin et ne change aucun statut", async () => {
    findAdmin.mockResolvedValue(null);
    await handleUpdate(callback(`st:c:${ORDER}`));
    expect(changeOrderStatus).not.toHaveBeenCalled();
    expect(answerCallbackQuery).toHaveBeenCalledWith("cb1", "Accès refusé.");
  });
});

describe("bot Telegram : boutons", () => {
  it("change le statut pour un admin, avec son identifiant comme acteur", async () => {
    asAdmin(true);
    await handleUpdate(callback(`st:c:${ORDER}`));
    expect(changeOrderStatus).toHaveBeenCalledWith(
      expect.objectContaining({ orderNumber: ORDER, to: "CONFIRMED", actor: "telegram:111" }),
    );
  });

  it("n'annule pas au premier clic : il faut confirmer", async () => {
    asAdmin(true);
    await handleUpdate(callback(`st:x:${ORDER}`));
    expect(changeOrderStatus).not.toHaveBeenCalled();
    await handleUpdate(callback(`st:X:${ORDER}`));
    expect(changeOrderStatus).toHaveBeenCalledWith(expect.objectContaining({ to: "CANCELLED" }));
  });

  it("rejette un numéro de commande falsifié ou un code inconnu", async () => {
    asAdmin(true);
    await handleUpdate(callback("st:c:HACK"));
    await handleUpdate(callback(`st:z:${ORDER}`));
    await handleUpdate(callback("n'importe quoi"));
    expect(changeOrderStatus).not.toHaveBeenCalled();
  });
});

describe("clavier des commandes", () => {
  it("propose l'action suivante selon l'état", () => {
    const labels = (s: Parameters<typeof orderKeyboard>[1]) => orderKeyboard(ORDER, s).flat().map((b) => b.text);
    expect(labels("PENDING")[0]).toContain("Confirmer");
    expect(labels("CONFIRMED")[0]).toContain("Préparer");
    expect(labels("PREPARING")[0]).toContain("Expédier");
    expect(labels("SHIPPED")[0]).toContain("Livrée");
    expect(orderKeyboard(ORDER, "DELIVERED")).toEqual([]);
    expect(orderKeyboard(ORDER, "CANCELLED")).toEqual([]);
  });

  it("respecte la limite de 64 octets de Telegram", () => {
    for (const status of ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"] as const) {
      for (const ask of [false, true]) {
        for (const b of orderKeyboard(ORDER, status, ask).flat()) {
          expect(new TextEncoder().encode(b.callback_data).length).toBeLessThanOrEqual(64);
        }
      }
    }
  });
});