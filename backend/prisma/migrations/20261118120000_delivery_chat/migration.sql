CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "deliveryId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "text" VARCHAR(2000) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),

    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ChatMessage_deliveryId_createdAt_idx"
    ON "ChatMessage"("deliveryId", "createdAt");

CREATE INDEX "ChatMessage_deliveryId_senderId_readAt_idx"
    ON "ChatMessage"("deliveryId", "senderId", "readAt");

ALTER TABLE "ChatMessage"
    ADD CONSTRAINT "ChatMessage_deliveryId_fkey"
    FOREIGN KEY ("deliveryId") REFERENCES "Delivery"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ChatMessage"
    ADD CONSTRAINT "ChatMessage_senderId_fkey"
    FOREIGN KEY ("senderId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
