import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { kitchenApi } from '../api';

const kitchenOrdersKey = ['kitchenOrders'] as const;

export function useKitchenWorkspace() {
  return useQuery({
    queryKey: ['kitchenWorkspace'],
    queryFn: kitchenApi.getWorkspace,
  });
}

export function useKitchenOrders() {
  return useQuery({
    queryKey: kitchenOrdersKey,
    queryFn: kitchenApi.getOrders,
    refetchInterval: 10_000,
  });
}

export function useUpdateKitchenOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) =>
      kitchenApi.updateOrderStatus(orderId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: kitchenOrdersKey }),
  });
}

export function useReportKitchenIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason: string }) =>
      kitchenApi.reportIssue(orderId, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: kitchenOrdersKey }),
  });
}
