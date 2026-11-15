"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { roleLabels } from "@/lib/labels";
import type { ChatMessage } from "@/lib/messages";
import { sendMessageAction } from "./actions";

const POLL_MS = 4000;

const errorTexts: Record<string, string> = {
  empty: "Shkruani një mesazh.",
  too_long: "Mesazhi është shumë i gjatë (maksimumi 500 shenja).",
  forbidden: "Nuk keni të drejtë të shkruani këtu.",
  not_found: "Raporti nuk ekziston.",
  closed: "Biseda është e mbyllur.",
};

type ChatProps = {
  reportId: number;
  currentUserId: number;
  initialMessages: ChatMessage[];
  initialCanSend: boolean;
};

export default function Chat({
  reportId,
  currentUserId,
  initialMessages,
  initialCanSend,
}: ChatProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [canSend, setCanSend] = useState(initialCanSend);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/reports/${reportId}/messages`, {
        cache: "no-store",
      });
      if (!response.ok) {
        return;
      }
      const data = await response.json();
      setMessages(data.messages);
      setCanSend(data.canSend);
    } catch {}
  }, [reportId]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        load();
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages.length]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) {
      return;
    }
    setPending(true);
    setError("");
    try {
      const result = await sendMessageAction(reportId, text);
      if ("error" in result) {
        setError(errorTexts[result.error] ?? "Dërgimi dështoi.");
        return;
      }
      setText("");
      await load();
    } catch {
      setError("Dërgimi dështoi. Provoni përsëri.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="chat">
      <div className="chat-messages" ref={listRef}>
        {messages.length === 0 ? (
          <p className="muted">Nuk ka mesazhe ende.</p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={
                m.senderId === currentUserId ? "bubble mine" : "bubble"
              }
            >
              <span className="bubble-author">
                {m.senderName} ·{" "}
                {roleLabels[m.senderRole as keyof typeof roleLabels] ??
                  m.senderRole}
              </span>
              <p>{m.body}</p>
              <time>{m.sentAt}</time>
            </div>
          ))
        )}
      </div>

      {canSend ? (
        <form onSubmit={onSubmit} className="chat-form">
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={2}
            maxLength={500}
            placeholder="Shkruani një mesazh..."
            aria-label="Mesazhi"
          />
          <button type="submit" disabled={pending}>
            Dërgo
          </button>
        </form>
      ) : (
        <p className="muted">
          Biseda hapet kur raporti ka staf të caktuar dhe mbyllet kur raporti
          mbyllet.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
