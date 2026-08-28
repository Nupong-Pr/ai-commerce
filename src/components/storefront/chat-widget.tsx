"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { AI_UNAVAILABLE_MESSAGE } from "@/lib/ai/copy";

// Keep the product keyword as its own word — retrieval tokenises on spaces.
const SUGGESTIONS = ["รองเท้าวิ่ง มีรุ่นไหน", "กระเป๋าเป้ ราคาเท่าไหร่", "เสื้อฮู้ดดี้ มีสีอะไร"];

// Created once — a new transport per render would churn the chat connection.
const chatTransport = new DefaultChatTransport({ api: "/api/chat" });

const PRODUCT_PATH_SPLIT = /(\/products\/[a-zA-Z0-9]+)/g;
const PRODUCT_PATH_EXACT = /^\/products\/[a-zA-Z0-9]+$/;

/** Render assistant text, turning /products/<id> mentions into real links. */
function renderText(text: string) {
  return text.split(PRODUCT_PATH_SPLIT).map((part, i) =>
    PRODUCT_PATH_EXACT.test(part) ? (
      <Link
        key={i}
        href={part}
        className="font-medium text-gray-900 underline underline-offset-2"
      >
        {part}
      </Link>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  // Only auto-follow the stream while the user is already near the bottom, so
  // scrolling up to re-read history isn't fought on every token.
  const stickToBottom = useRef(true);

  const { messages, sendMessage, status, error, stop } = useChat({
    transport: chatTransport,
  });

  const busy = status === "submitted" || status === "streaming";

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottom.current =
      el.scrollHeight - el.clientHeight - el.scrollTop < 40;
  }

  useEffect(() => {
    if (!stickToBottom.current) return;
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, status]);

  function submit(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    stickToBottom.current = true;
    sendMessage({ text: trimmed });
    setInput("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open ? (
        <div className="flex h-[30rem] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <span className="text-sm font-semibold text-gray-900">ผู้ช่วย AI แนะนำสินค้า</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-gray-600"
              aria-label="ปิด"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div
            ref={scrollRef}
            onScroll={onScroll}
            className="chat-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-500">
                  ถามเกี่ยวกับสินค้าในร้านได้เลยค่ะ เช่น ราคา สต๊อก หรือแนะนำสินค้า
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => submit(s)}
                      className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-600 hover:bg-gray-50"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((message) => {
              const text = message.parts
                .filter((p) => p.type === "text")
                .map((p) => ("text" in p ? p.text : ""))
                .join("");
              const mine = message.role === "user";
              return (
                <div key={message.id} className={mine ? "text-right" : "text-left"}>
                  <div
                    className={
                      "inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm " +
                      (mine
                        ? "bg-gray-900 text-white"
                        : "bg-gray-100 text-gray-800")
                    }
                  >
                    {mine ? text : renderText(text)}
                  </div>
                </div>
              );
            })}

            {status === "submitted" ? (
              <div className="text-left">
                <div className="inline-block rounded-2xl bg-gray-100 px-3 py-2 text-sm text-gray-400">
                  กำลังพิมพ์…
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="text-left">
                <div className="inline-block max-w-[85%] rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-700">
                  {AI_UNAVAILABLE_MESSAGE}
                </div>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
            className="flex items-center gap-2 border-t border-gray-100 px-3 py-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="พิมพ์คำถามเกี่ยวกับสินค้า…"
              className="h-9 flex-1 rounded-full border border-gray-300 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus-visible:border-gray-900 focus-visible:outline-none"
            />
            {busy ? (
              <button
                type="button"
                onClick={() => stop()}
                className="h-9 shrink-0 rounded-full bg-gray-200 px-3 text-sm text-gray-700 hover:bg-gray-300"
              >
                หยุด
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="h-9 shrink-0 rounded-full bg-gray-900 px-4 text-sm text-white hover:bg-gray-700 disabled:opacity-40"
              >
                ส่ง
              </button>
            )}
          </form>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg transition-transform hover:scale-105"
        aria-label="เปิดผู้ช่วย AI"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 12a8 8 0 0 1-11.4 7.2L3 21l1.8-6.6A8 8 0 1 1 21 12Z" />
        </svg>
      </button>
    </div>
  );
}
