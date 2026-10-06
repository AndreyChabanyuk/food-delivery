ALTER TABLE "PendingRegistration" RENAME COLUMN "tokenHash" TO "codeHash";
ALTER TABLE "PendingRegistration" ADD COLUMN "fullName" TEXT NOT NULL DEFAULT '';
ALTER TABLE "PendingRegistration" ALTER COLUMN "fullName" DROP DEFAULT;
ALTER TABLE "PendingRegistration" ADD COLUMN "attempts" INTEGER NOT NULL DEFAULT 0;
