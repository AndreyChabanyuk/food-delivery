export type SupportStatus = 'WAITING' | 'ACTIVE' | 'CLOSED';
export type SupportRole = 'AGENT' | 'SUPERAGENT';
export type SupportMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
  readAt: string | null;
  sender: { name: string | null };
};
export type SupportConversation = {
  id: string;
  customerId: string;
  assignedAgentId: string | null;
  status: SupportStatus;
  outcome?: string | null;
  outcomeNote?: string | null;
  createdAt: string;
  updatedAt: string;
  closedAt?: string | null;
  unreadCount?: number;
  customer?: { id: string; name: string | null; email: string };
  assignedAgent?: { id: string; name: string | null } | null;
  assignments?: { agent: { id: string; name: string | null; email: string }; assignedAt: string; releasedAt: string | null }[];
  messages?: { text: string; createdAt: string }[];
};
export type SupportStaff = {
  id: string;
  userId: string;
  role: SupportRole;
  user: { id: string; name: string | null; email: string };
};
export type SupportAccess = { userId: string; isAdmin: boolean; role: SupportRole | null };

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/support/${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const payload = await response.json().catch(() => ({})) as { message?: string | string[] } & T;
  if (!response.ok) {
    const message = Array.isArray(payload.message) ? payload.message[0] : payload.message;
    throw new Error(message || 'Не удалось выполнить запрос');
  }
  return payload;
}

export const supportApi = {
  getAccess: () => request<SupportAccess>('me'),
  getConversation: () => request<SupportConversation | null>('conversation'),
  openConversation: () => request<SupportConversation>('conversation', 'POST'),
  getMessages: (id: string) => request<SupportMessage[]>(`conversations/${id}/messages`),
  sendMessage: (id: string, text: string, clientMessageId: string) => request<SupportMessage>(`conversations/${id}/messages`, 'POST', { text, clientMessageId }),
  markRead: (id: string) => request(`conversations/${id}/read`, 'PATCH'),
  getQueue: () => request<SupportConversation[]>('queue'),
  getAssigned: () => request<SupportConversation[]>('assigned'),
  getHistory: () => request<SupportConversation[]>('history'),
  claim: (id: string) => request<SupportConversation>(`conversations/${id}/claim`, 'POST'),
  release: (id: string) => request(`conversations/${id}/release`, 'PATCH'),
  close: (id: string, outcome: string, note: string) => request(`conversations/${id}/close`, 'PATCH', { outcome, note }),
  getStaff: () => request<SupportStaff[]>('staff'),
  provisionStaff: (email: string, role: SupportRole) => request<SupportStaff>('staff', 'POST', { email, role }),
  removeStaff: (userId: string) => request(`staff/${userId}`, 'DELETE'),
};
