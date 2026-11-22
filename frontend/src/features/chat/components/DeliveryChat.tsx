'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useDeliveryChat } from '../api/useDeliveryChat';

export function DeliveryChat({
  deliveryId,
  readOnly = false,
}: {
  deliveryId: string;
  readOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const chat = useDeliveryChat(deliveryId, open, !readOnly);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.messages.length, open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setSendError('');
    try {
      await chat.send(text);
      setDraft('');
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Не удалось отправить сообщение');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="mt-3 rounded-xl border border-gray-200 bg-white p-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="cursor-pointer font-semibold text-orange-700 hover:text-orange-800"
      >
        {open ? 'Скрыть чат' : readOnly ? 'История чата' : 'Написать в чат'}
      </button>

      {open && (
        <div className="mt-3">
          <div className="max-h-72 min-h-24 space-y-2 overflow-y-auto rounded-lg bg-gray-50 p-3" aria-live="polite">
            {chat.isPending && <p className="text-sm text-gray-500">Загружаем сообщения…</p>}
            {chat.isError && <p role="alert" className="text-sm text-red-700">{chat.error.message}</p>}
            {!chat.isPending && !chat.isError && chat.messages.length === 0 && (
              <p className="text-sm text-gray-500">Сообщений пока нет. Напишите, если нужно уточнить детали доставки.</p>
            )}
            {chat.messages.map((message) => {
              const mine = message.senderId === chat.currentUserId;
              return (
                <article key={message.id} className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${mine ? 'ml-auto bg-orange-100 text-gray-900' : 'bg-white text-gray-900 shadow-sm'}`}>
                  <p className="mb-1 text-xs font-semibold text-gray-600">{mine ? 'Вы' : message.sender.name || 'Собеседник'}</p>
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                  <time className="mt-1 block text-right text-[11px] text-gray-500">
                    {new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(message.createdAt))}
                    {mine && message.readAt ? ' · Прочитано' : ''}
                  </time>
                </article>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {!readOnly && (
            <>
              {!chat.connected && !chat.connectionError && <p className="mt-2 text-xs text-gray-500">Подключаем чат…</p>}
              {chat.connectionError && <p role="alert" className="mt-2 text-sm text-red-700">{chat.connectionError}</p>}
              {sendError && <p role="alert" className="mt-2 text-sm text-red-700">{sendError}</p>}
              <form onSubmit={submit} className="mt-2 flex gap-2">
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={2000}
                  aria-label="Сообщение"
                  placeholder="Напишите сообщение…"
                  disabled={!chat.connected || sending}
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                />
                <button
                  type="submit"
                  disabled={!chat.connected || sending || !draft.trim()}
                  className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending ? '…' : 'Отправить'}
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </section>
  );
}
