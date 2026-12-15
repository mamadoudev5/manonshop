import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/telegram-bot.service", () => ({ handleUpdate: vi.fn(async () => undefined) }));

import { POST } from "@/app/api/telegram/webhook/route";
import { handleUpdate } from "@/services/telegram-bot.service";

const SECRET = "secret_de_test-123";
const call = (headers: Record<string, string> = {}, body: unknown = { update_id: 1 }) =>
  POST(new Request("http://localhost/api/telegram/webhook", { method: "POST", headers, body: JSON.stringify(body) }));

beforeEach(() => {
  vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", SECRET);
  vi.clearAllMocks();
});
afterEach(() => vi.unstubAllEnvs());

describe("webhook Telegram", () => {
  it("refuse sans secret", async () => {
    expect((await call()).status).toBe(403);
    expect(handleUpdate).not.toHaveBeenCalled();
  });

  it("refuse un mauvais secret", async () => {
    expect((await call({ "x-telegram-bot-api-secret-token": "faux" })).status).toBe(403);
    expect(handleUpdate).not.toHaveBeenCalled();
  });

  it("refuse tout si le secret n'est pas configuré", async () => {
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", "");
    expect((await call({ "x-telegram-bot-api-secret-token": "" })).status).toBe(403);
  });

  it("accepte le bon secret et traite la mise à jour", async () => {
    const res = await call({ "x-telegram-bot-api-secret-token": SECRET });
    expect(res.status).toBe(200);
    expect(handleUpdate).toHaveBeenCalledTimes(1);
  });

  it("répond 200 même si le traitement plante (évite les renvois en boucle)", async () => {
    vi.mocked(handleUpdate).mockRejectedValueOnce(new Error("boom"));
    const res = await call({ "x-telegram-bot-api-secret-token": SECRET });
    expect(res.status).toBe(200);
  });
});