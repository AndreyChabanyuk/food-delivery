'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import type { DeliveryChatMessage } from '@/shared/types/chat.types';
import { chatApi } from './chat';

type ChatAck = { ok?: true; error?: string };
type SendAck = { message?: DeliveryChatMessage; error?: string };

export function useDeliveryChat(
  deliveryId: string,
  open: boolean,
  live = true,
) {
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const userId = user?.id;
  const queryKey = useMemo(() => ['deliveryChat', deliveryId] as const, [deliveryId]);
  const messagesQuery = useQuery({
    queryKey,
    queryFn: () => chatApi.getMessages(deliveryId),
    enabled: open && Boolean(deliveryId),
    staleTime: 0,
  });

  useEffect(() => {
    if (!open || !live || !userId) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;
    const upsertMessage = (message: DeliveryChatMessage) => {
      queryClient.setQueryData<DeliveryChatMessage[]>(queryKey, (current = []) => {
        const existingIndex = current.findIndex(({ id }) => id === message.id);
        if (existingIndex < 0) return [...current, message];
        return current.map((item, index) => index === existingIndex ? message : item);
      });
    };

    socket.on('connect', () => {
      setConnected(true);
      setConnectionError('');
      socket.emit('chat:join', { deliveryId }, (result: ChatAck) => {
        if (result.error) {
          setConnectionError(result.error);
          return;
        }
        void queryClient.invalidateQueries({ queryKey });
        socket.emit('chat:read', { deliveryId });
      });
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', (error: Error) => {
      setConnected(false);
      setConnectionError(error.message === 'Требуется авторизация'
        ? error.message
        : 'Не удалось подключиться к чату. Проверьте соединение.');
    });
    socket.on('chat:message', (message: DeliveryChatMessage) => {
      upsertMessage(message);
      if (message.senderId !== userId) {
        socket.emit('chat:read', { deliveryId });
      }
    });
    socket.on('chat:read', (event: { deliveryId: string; readerId: string; readAt: string }) => {
      if (event.deliveryId !== deliveryId) return;
      queryClient.setQueryData<DeliveryChatMessage[]>(queryKey, (current = []) =>
        current.map((message) => message.senderId !== event.readerId && !message.readAt
          ? { ...message, readAt: event.readAt }
          : message),
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [deliveryId, live, open, queryClient, queryKey, userId]);

  async function send(text: string) {
    const socket = socketRef.current;
    if (!socket?.connected) throw new Error('Чат пока не подключён');

    const result = await new Promise<SendAck>((resolve) => {
      socket.emit('chat:send', { deliveryId, text }, resolve);
    });
    const message = result.message;
    if (result.error || !message) {
      throw new Error(result.error || 'Не удалось отправить сообщение');
    }
    queryClient.setQueryData<DeliveryChatMessage[]>(queryKey, (current = []) => {
      return current.some(({ id }) => id === message.id)
        ? current
        : [...current, message];
    });
  }

  return {
    ...messagesQuery,
    messages: messagesQuery.data ?? [],
    connected,
    connectionError,
    currentUserId: user?.id,
    send,
  };
}
