'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { io } from 'socket.io-client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supportApi, type SupportConversation, type SupportMessage, type SupportRole } from '../api/support';

const keys = {
  access: ['support', 'access'] as const,
  queue: ['support', 'queue'] as const,
  assigned: ['support', 'assigned'] as const,
  history: ['support', 'history'] as const,
  staff: ['support', 'staff'] as const,
  messages: (id: string) => ['support', 'messages', id] as const,
};
const outcomeNames: Record<string, string> = {
  RESOLVED: 'Решено',
  UNRESOLVED: 'Не решено',
  SPAM: 'Спам',
  OTHER: 'Другое',
};

export function SupportOperations() {
  const queryClient = useQueryClient();
  const accessQuery = useQuery({ queryKey: keys.access, queryFn: supportApi.getAccess, retry: false });
  const access = accessQuery.data;
  const queueQuery = useQuery({ queryKey: keys.queue, queryFn: supportApi.getQueue, enabled: Boolean(access?.isAdmin || access?.role), refetchInterval: 5000 });
  const assignedQuery = useQuery({ queryKey: keys.assigned, queryFn: supportApi.getAssigned, enabled: Boolean(access?.isAdmin || access?.role), refetchInterval: 5000 });
  const historyQuery = useQuery({ queryKey: keys.history, queryFn: supportApi.getHistory, enabled: Boolean(access?.isAdmin || access?.role === 'SUPERAGENT') });
  const staffQuery = useQuery({ queryKey: keys.staff, queryFn: supportApi.getStaff, enabled: Boolean(access?.isAdmin) });
  const [selected, setSelected] = useState<SupportConversation | null>(null);
  const [draft, setDraft] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<SupportRole>('AGENT');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const messagesQuery = useQuery({ queryKey: keys.messages(selected?.id ?? ''), queryFn: () => supportApi.getMessages(selected!.id), enabled: Boolean(selected) });
  const messages = messagesQuery.data ?? [];
  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: keys.queue }),
      queryClient.invalidateQueries({ queryKey: keys.assigned }),
      queryClient.invalidateQueries({ queryKey: keys.history }),
      queryClient.invalidateQueries({ queryKey: keys.staff }),
      queryClient.invalidateQueries({ queryKey: ['support', 'messages'] }),
    ]);
    setSelected((current) => {
      if (!current) return current;
      const updated = [
        ...(queryClient.getQueryData<SupportConversation[]>(keys.queue) ?? []),
        ...(queryClient.getQueryData<SupportConversation[]>(keys.assigned) ?? []),
        ...(queryClient.getQueryData<SupportConversation[]>(keys.history) ?? []),
      ].find(({ id }) => id === current.id);
      return updated ?? current;
    });
  }, [queryClient]);
  const run = async (operation: () => Promise<unknown>) => {
    setError(''); setNotice('');
    try {
      const result = await operation();
      if (isSupportConversation(result)) setSelected(result);
      await refresh();
    }
    catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось выполнить действие');
      await refresh();
    }
  };

  useEffect(() => {
    if (!access?.userId) return;
    const selectedId = selected?.id;
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    const socket = io(`${socketUrl}/support`, { withCredentials: true });
    socket.on('connect', () => { if (selectedId) socket.emit('support:join', { conversationId: selectedId }); });
    socket.on('support:message', (message: SupportMessage) => {
      if (selectedId && message.conversationId === selectedId) void queryClient.invalidateQueries({ queryKey: keys.messages(selectedId) });
    });
    socket.on('support:updated', () => void refresh());
    socket.on('support:queueUpdated', () => void refresh());
    return () => { socket.disconnect(); };
  }, [access?.userId, queryClient, refresh, selected?.id]);

  useEffect(() => { if (!selected) return; document.getElementById('support-messages-end')?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length, selected]);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || !draft.trim()) return;
    await run(async () => {
      await supportApi.sendMessage(selected.id, draft.trim(), crypto.randomUUID());
      setDraft('');
    });
  };

  if (accessQuery.isLoading) return <main className="p-8">Загрузка кабинета поддержки…</main>;
  if (accessQuery.isError || (!access?.isAdmin && !access?.role)) return <main className="mx-auto max-w-xl p-10 text-center"><h1 className="mb-3 text-2xl font-bold">Нет доступа к поддержке</h1><Link href="/authorization/login?next=%2Fadmin%2Fsupport" className="text-orange-600 underline">Войти в аккаунт</Link></main>;

  const isSuperagent = access?.isAdmin || access?.role === 'SUPERAGENT';
  const canReply = selected?.status === 'ACTIVE' && (access?.isAdmin || selected.assignedAgentId === access?.userId);

  return <main className="min-h-screen bg-slate-50 p-4 text-slate-950 sm:p-8">
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><Link href="/admin" className="text-sm text-orange-700 hover:underline">← Панель управления</Link><h1 className="mt-2 text-3xl font-bold">Поддержка</h1><p className="text-slate-600">Очередь обращений, активные диалоги и история</p></div><span className="rounded-full bg-white px-3 py-2 text-sm">{access?.isAdmin ? 'Администратор' : access?.role === 'SUPERAGENT' ? 'Суперагент' : 'Оператор'}</span></header>
    {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}{notice && <p className="mb-4 rounded-lg bg-emerald-50 p-3 text-emerald-700">{notice}</p>}

    <div className="grid min-h-[600px] gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="space-y-5">
        <ConversationList title={`Ожидают ответа (${queueQuery.data?.length ?? 0})`} conversations={queueQuery.data ?? []} selectedId={selected?.id} onSelect={setSelected} action={(item) => <button onClick={() => void run(async () => { await supportApi.claim(item.id); setSelected(item); })} className="cursor-pointer rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white">Принять</button>} />
        <ConversationList title={`В работе (${assignedQuery.data?.length ?? 0})`} conversations={assignedQuery.data ?? []} selectedId={selected?.id} onSelect={setSelected} />
        {isSuperagent && <ConversationList title={`История (${historyQuery.data?.length ?? 0})`} conversations={historyQuery.data ?? []} selectedId={selected?.id} onSelect={setSelected} />}
      </aside>
      <section className="flex min-h-[520px] flex-col rounded-2xl border border-slate-200 bg-white">
        {!selected ? <div className="grid flex-1 place-items-center p-8 text-center text-slate-500">Выберите обращение слева</div> : <>
          <header className="flex flex-wrap items-center justify-between gap-3 border-b p-5"><div><h2 className="font-semibold">{selected.customer?.name || 'Покупатель'}</h2><p className="text-sm text-slate-500">{selected.customer?.email} · создано {new Date(selected.createdAt).toLocaleString('ru-RU')}</p>{selected.assignedAgent && <p className="text-sm text-slate-500">Оператор: {selected.assignedAgent.name || 'без имени'}</p>}</div><div className="flex flex-wrap gap-2">{selected.status === 'WAITING' && (access?.isAdmin || access?.role === 'AGENT') && <button onClick={() => void run(async () => { await supportApi.claim(selected.id); })} className="cursor-pointer rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white">Принять диалог</button>}{selected.status === 'ACTIVE' && canReply && <><button onClick={() => void run(() => supportApi.release(selected.id))} className="cursor-pointer rounded-lg border px-3 py-2 text-sm">Вернуть в очередь</button><select aria-label="Результат обращения" defaultValue="RESOLVED" id="support-outcome" className="rounded-lg border px-2"><option value="RESOLVED">Решено</option><option value="UNRESOLVED">Не решено</option><option value="SPAM">Спам</option><option value="OTHER">Другое</option></select><button onClick={() => { const outcome = (document.getElementById('support-outcome') as HTMLSelectElement | null)?.value || 'OTHER'; const note = window.prompt('Комментарий к итогу (необязательно)') || ''; void run(() => supportApi.close(selected.id, outcome, note)); }} className="cursor-pointer rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Завершить</button></>}</div></header>
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-5">{messages.map((message) => <div key={message.id} className={`max-w-[80%] rounded-xl p-3 ${message.senderId === selected.customerId ? 'bg-white' : 'ml-auto bg-orange-100'}`}><p className="mb-1 text-xs text-slate-500">{message.sender.name || (message.senderId === selected.customerId ? 'Покупатель' : 'Оператор')}</p><p className="whitespace-pre-wrap break-words">{message.text}</p><time className="mt-1 block text-right text-xs text-slate-500">{new Date(message.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</time></div>)}<div id="support-messages-end" /></div>
          {canReply && <form onSubmit={(event) => void send(event)} className="flex gap-2 border-t p-4"><textarea value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} rows={2} placeholder="Ответ покупателю" className="min-w-0 flex-1 resize-y rounded-xl border p-3"/><button disabled={!draft.trim()} className="cursor-pointer self-end rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white disabled:opacity-50">Отправить</button></form>}
          {selected.status === 'CLOSED' && <div className="space-y-1 border-t p-4 text-sm text-slate-500"><p>Обращение закрыто: {selected.outcome ? outcomeNames[selected.outcome] || selected.outcome : 'результат не указан'}{selected.outcomeNote ? ` · ${selected.outcomeNote}` : ''}. История доступна только для чтения.</p>{selected.assignments && selected.assignments.length > 0 && <p>В диалоге участвовали: {selected.assignments.map(({ agent, assignedAt }) => `${agent.name || agent.email} (${new Date(assignedAt).toLocaleDateString('ru-RU')})`).join(', ')}.</p>}</div>}
        </>}
      </section>
    </div>

    {access?.isAdmin && <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="mb-3 text-xl font-semibold">Сотрудники поддержки</h2><form className="mb-4 flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); void run(async () => { await supportApi.provisionStaff(staffEmail, staffRole); setStaffEmail(''); }); }}><input required type="email" value={staffEmail} onChange={(event) => setStaffEmail(event.target.value)} placeholder="Email зарегистрированного аккаунта" className="min-w-60 flex-1 rounded-lg border px-3 py-2"/><select value={staffRole} onChange={(event) => setStaffRole(event.target.value as SupportRole)} className="rounded-lg border px-3"><option value="AGENT">Оператор</option><option value="SUPERAGENT">Суперагент</option></select><button className="cursor-pointer rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white">Выдать доступ</button></form><ul className="space-y-2">{(staffQuery.data ?? []).map((staff) => <li key={staff.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"><span>{staff.user.name || staff.user.email} · {staff.role === 'AGENT' ? 'Оператор' : 'Суперагент'}</span><button onClick={() => void run(() => supportApi.removeStaff(staff.userId))} className="cursor-pointer text-sm text-red-600">Отключить</button></li>)}</ul></section>}
  </main>;
}

function ConversationList({ title, conversations, selectedId, onSelect, action }: { title: string; conversations: SupportConversation[]; selectedId?: string; onSelect: (conversation: SupportConversation) => void; action?: (conversation: SupportConversation) => ReactNode }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><h2 className="border-b px-4 py-3 font-semibold">{title}</h2><ul className="max-h-72 divide-y overflow-y-auto">{conversations.length === 0 && <li className="p-4 text-sm text-slate-500">Пока обращений нет</li>}{conversations.map((item) => <li key={item.id} className={`p-3 ${selectedId === item.id ? 'bg-orange-50' : ''}`}><button onClick={() => onSelect(item)} className="w-full cursor-pointer text-left"><span className="block truncate font-medium">{item.customer?.name || item.customer?.email || 'Покупатель'}</span><span className="mt-1 block truncate text-sm text-slate-500">{item.messages?.[0]?.text || 'Новое обращение'}</span><span className="mt-1 block text-xs text-slate-400">{new Date(item.updatedAt).toLocaleString('ru-RU')}</span></button>{action && <div className="mt-2">{action(item)}</div>}</li>)}</ul></section>;
}

function isSupportConversation(value: unknown): value is SupportConversation {
  return typeof value === 'object' && value !== null && 'id' in value && 'status' in value && 'customerId' in value;
}
