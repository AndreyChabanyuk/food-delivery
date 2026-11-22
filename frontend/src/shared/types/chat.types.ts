export type DeliveryChatMessage = {
  id: string;
  deliveryId: string;
  senderId: string;
  text: string;
  createdAt: string;
  readAt: string | null;
  sender: { name: string | null };
};
