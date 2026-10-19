ALTER TABLE "User" ADD COLUMN "phone" TEXT;
ALTER TABLE "PendingRegistration" ADD COLUMN "phone" TEXT;

CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");
CREATE UNIQUE INDEX "PendingRegistration_phone_key" ON "PendingRegistration"("phone");
