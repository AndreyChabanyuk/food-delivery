CREATE TYPE "CourierApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "CourierTransport" AS ENUM ('FOOT', 'BICYCLE', 'SCOOTER', 'CAR');

CREATE TABLE "CourierApplication" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "transport" "CourierTransport" NOT NULL,
  "experience" TEXT,
  "comment" TEXT,
  "status" "CourierApplicationStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "reviewedAt" TIMESTAMP(3),
  CONSTRAINT "CourierApplication_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CourierApplication_userId_key" ON "CourierApplication"("userId");
CREATE INDEX "CourierApplication_status_createdAt_idx" ON "CourierApplication"("status", "createdAt");

ALTER TABLE "CourierApplication"
  ADD CONSTRAINT "CourierApplication_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;