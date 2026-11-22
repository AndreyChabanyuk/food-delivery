import type { DeliveryChatMessage } from '@/shared/types/chat.types';

async function request<T>(
  deliveryId: string,
  path = '',
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(
    `/api/chat/deliveries/${encodeURIComponent(deliveryId)}/messages${path}`,
    { ...init, credentials: 'include', cache: 'no-store' },
  );
  const payload = await response.json().catch(() => ({})) as {
    message?: string | string[];
  } & T;
  if (!response.ok) {
    throw new Error(
      Array.isArray(payload.message)
        ? payload.message[0]
        : payload.message || 'Не удалось загрузить чат',
    );
  }
  return payload;
}

export const chatApi = {
  getMessages: (deliveryId: string) => request<DeliveryChatMessage[]>(deliveryId),
};
