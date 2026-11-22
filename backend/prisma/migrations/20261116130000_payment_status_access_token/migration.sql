ALTER TABLE "OrderGroup" ADD COLUMN "paymentStatusTokenHash" TEXT;

CREATE INDEX "OrderGroup_paymentStatusTokenHash_idx" ON "OrderGroup"("paymentStatusTokenHash");
