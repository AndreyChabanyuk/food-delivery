'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { io, type Socket } from 'socket.io-client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { useSupportStore } from '../store/support.store';
import { supportApi, type SupportMessage } from '../api/support';

const conversationKey = ['support', 'conversation'] as const;
const messageKey = (id: string) => ['support', 'messages', id] as const;

export function SupportChatWidget() {
  const { data: user } = useCurrentUser();
  const queryClient = useQueryClient();
  const isOpen = useSupportStore((state) => state.isOpen);
  const close = useSupportStore((state) => state.close);
  const toggle = useSupportStore((state) => state.toggle);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const openingRef = useRef(false);
  const conversationQuery = useQuery({
    queryKey: conversationKey,
    queryFn: supportApi.getConversation,
    enabled: Boolean(user),
    refetchInterval: isOpen ? 8000 : 30000,
  });
  const conversation = conversationQuery.data;
  const messagesQuery = useQuery({
    queryKey: messageKey(conversation?.id ?? ''),
    queryFn: () => supportApi.getMessages(conversation!.id),
    enabled: Boolean(isOpen && user && conversation),
  });
  const messages = messagesQuery.data ?? [];

  useEffect(() => {
    if (!isOpen || !user || !conversationQuery.isSuccess || conversationQuery.data || openingRef.current) return;
    openingRef.current = true;
    void supportApi.openConversation()
      .then((created) => queryClient.setQueryData(conversationKey, created))
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Не удалось открыть чат'))
      .finally(() => { openingRef.current = false; });
  }, [conversationQuery.data, conversationQuery.isSuccess, isOpen, queryClient, user]);

  useEffect(() => {
    if (!isOpen || !user || !conversation) return;
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    const socket: Socket = io(`${socketUrl}/support`, { withCredentials: true });
    socket.on('connect', () => {
      socket.emit('support:join', { conversationId: conversation.id }, (result: { error?: string }) => {
        if (result?.error) setError(result.error);
        else void supportApi.markRead(conversation.id).then(() => queryClient.invalidateQueries({ queryKey: conversationKey }));
      });
    });
    socket.on('support:message', (message: SupportMessage) => {
      if (message.conversationId !== conversation.id) return;
      void queryClient.invalidateQueries({ queryKey: messageKey(conversation.id) });
      if (message.senderId !== user.id) {
        void supportApi.markRead(conversation.id).then(() => queryClient.invalidateQueries({ queryKey: conversationKey }));
      }
    });
    socket.on('support:updated', () => {
      void queryClient.invalidateQueries({ queryKey: conversationKey });
      void queryClient.invalidateQueries({ queryKey: messageKey(conversation.id) });
    });
    socket.on('connect_error', () => setError('Не удалось подключиться к чату. Попробуйте отправить сообщение ещё раз.'));
    return () => { socket.disconnect(); };
  }, [conversation, isOpen, queryClient, user]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length, isOpen]);

  const openChat = () => {
    setError('');
    toggle();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !conversation || sending) return;
    setSending(true);
    setError('');
    try {
      const message = await supportApi.sendMessage(conversation.id, text, crypto.randomUUID());
      queryClient.setQueryData<SupportMessage[]>(messageKey(conversation.id), (current = []) => current.some((item) => item.id === message.id) ? current : [...current, message]);
      queryClient.invalidateQueries({ queryKey: conversationKey });
      setDraft('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось отправить сообщение');
    } finally {
      setSending(false);
    }
  };

  const unread = conversation?.unreadCount ?? 0;

  return (
    <>
      <button type="button" onClick={() => void openChat()} aria-label={isOpen ? 'Скрыть чат поддержки' : 'Открыть чат поддержки'} className="fixed bottom-5 right-5 z-[80] grid size-14 cursor-pointer place-items-center rounded-full bg-orange-500 text-white shadow-lg transition duration-200 hover:-translate-y-1 hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700">
        {isOpen ? <span className="text-2xl leading-none">×</span> : <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 fill-none stroke-current" strokeWidth="1.8"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-5.5 4v-4.7A2.5 2.5 0 0 1 4 13.5z"/><path d="M8 8h8M8 11.5h5"/></svg>}
        {!isOpen && unread > 0 && <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-xs font-bold">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {isOpen && <section aria-label="Чат поддержки" className="fixed bottom-24 right-5 z-[80] flex h-[min(620px,calc(100dvh-8rem))] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in slide-in-from-bottom-2">
        <header className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
          <div><h2 className="font-semibold">Поддержка</h2><p className="text-xs text-slate-300">{conversation?.status === 'ACTIVE' ? `Оператор: ${conversation.assignedAgent?.name || 'на связи'}` : conversation?.status === 'WAITING' ? 'Ожидает ответа оператора' : 'Напишите нам — мы поможем'}</p></div>
          <button type="button" onClick={close} aria-label="Свернуть чат" className="cursor-pointer rounded-lg px-2 py-1 text-xl hover:bg-white/10">−</button>
        </header>
        {!user ? <div className="grid flex-1 place-items-center p-6 text-center"><div><p className="mb-3 text-slate-700">Войдите в аккаунт, чтобы написать в поддержку и сохранить историю переписки.</p><Link href="/authorization/login?next=%2F%3Fsection%3Dsupport" onClick={close} className="inline-flex rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white">Войти</Link></div></div> : <>
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4" aria-live="polite">
            {conversation?.status === 'WAITING' && messages.length === 0 && <p className="rounded-xl bg-white p-3 text-sm text-slate-600">Напишите, чем помочь. Ваше обращение попадёт в очередь операторов.</p>}
            {messages.map((message) => <div key={message.id} className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${message.senderId === user.id ? 'ml-auto bg-orange-500 text-white' : 'bg-white text-slate-800 shadow-sm'}`}><p className="whitespace-pre-wrap break-words">{message.text}</p><time className="mt-1 block text-right text-[10px] opacity-70">{new Date(message.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</time></div>)}
            <div ref={endRef} />
            {messagesQuery.isLoading && <p className="text-center text-sm text-slate-500">Загружаем переписку…</p>}
            {conversation?.status === 'CLOSED' && <div className="rounded-xl bg-white p-3 text-center text-sm text-slate-600"><p>Обращение завершено. Переписка сохранена в истории.</p><button type="button" onClick={() => void supportApi.openConversation().then((created) => queryClient.setQueryData(conversationKey, created)).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Не удалось начать новое обращение'))} className="mt-3 cursor-pointer rounded-lg bg-orange-500 px-3 py-2 font-semibold text-white">Новое обращение</button></div>}
          </div>
          {error && <p role="alert" className="px-4 py-2 text-sm text-red-600">{error}</p>}
          <form onSubmit={(event) => void submit(event)} className="flex gap-2 border-t p-3">
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={1} placeholder="Напишите сообщение…" aria-label="Сообщение поддержки" className="max-h-24 min-w-0 flex-1 resize-y rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            <button type="submit" disabled={!draft.trim() || sending || !conversation || conversation.status === 'CLOSED'} className="cursor-pointer self-end rounded-xl bg-orange-500 px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{sending ? '…' : 'Отправить'}</button>
          </form>
        </>}
      </section>}
    </>
  );
}
