import { EventEmitter } from "node:events";
import type { PoolClient } from "pg";
import { pool } from "@/lib/db";

const CHANNEL = "chat_changed";

export async function notifyChat(
  client: PoolClient,
  reportId: number,
): Promise<void> {
  await client.query("SELECT pg_notify($1, $2)", [CHANNEL, String(reportId)]);
}

type ChatHub = { emitter: EventEmitter; listening: Promise<void> | null };

const globalForChat = globalThis as unknown as { chatHub?: ChatHub };

const hub = (globalForChat.chatHub ??= {
  emitter: new EventEmitter().setMaxListeners(0),
  listening: null,
});

async function startListening(): Promise<void> {
  const client = await pool.connect();
  client.on("notification", (message) => {
    if (message.payload) {
      hub.emitter.emit(message.payload);
    }
  });
  client.on("error", () => {
    hub.listening = null;
    client.release(true);

    hub.emitter.emit("lost");
  });
  await client.query(`LISTEN ${CHANNEL}`);
}

export async function subscribeToChat(
  reportId: number,
  onChange: () => void,
  onLost: () => void,
): Promise<() => void> {
  hub.listening ??= startListening().catch((err) => {
    hub.listening = null;
    throw err;
  });
  await hub.listening;

  const event = String(reportId);
  hub.emitter.on(event, onChange);
  hub.emitter.on("lost", onLost);

  return () => {
    hub.emitter.off(event, onChange);
    hub.emitter.off("lost", onLost);
  };
}
