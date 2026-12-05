CREATE TYPE "SupportStaffRole" AS ENUM ('AGENT', 'SUPERVISOR');
CREATE TYPE "SupportConversationStatus" AS ENUM ('WAITING', 'ACTIVE', 'CLOSED');
CREATE TYPE "SupportConversationOutcome" AS ENUM ('RESOLVED', 'UNRESOLVED', 'SPAM', 'OTHER');

CREATE TABLE "SupportStaff" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "SupportStaffRole" NOT NULL DEFAULT 'AGENT',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SupportStaff_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SupportConversation" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "assignedAgentId" TEXT,
    "status" "SupportConversationStatus" NOT NULL DEFAULT 'WAITING',
    "outcome" "SupportConversationOutcome",
    "outcomeNote" VARCHAR(1000),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "closedAt" TIMESTAMP(3),
    CONSTRAINT "SupportConversation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SupportMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "clientMessageId" TEXT,
    "text" VARCHAR(2000) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    CONSTRAINT "SupportMessage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SupportAssignment" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "releasedAt" TIMESTAMP(3),
    CONSTRAINT "SupportAssignment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SupportStaff_userId_key" ON "SupportStaff"("userId");
CREATE INDEX "SupportStaff_isActive_role_idx" ON "SupportStaff"("isActive", "role");
CREATE INDEX "SupportConversation_status_createdAt_idx" ON "SupportConversation"("status", "createdAt");
CREATE INDEX "SupportConversation_assignedAgentId_status_idx" ON "SupportConversation"("assignedAgentId", "status");
CREATE INDEX "SupportConversation_customerId_updatedAt_idx" ON "SupportConversation"("customerId", "updatedAt");
CREATE UNIQUE INDEX "SupportMessage_conversationId_senderId_clientMessageId_key" ON "SupportMessage"("conversationId", "senderId", "clientMessageId");
CREATE INDEX "SupportMessage_conversationId_createdAt_idx" ON "SupportMessage"("conversationId", "createdAt");
CREATE INDEX "SupportMessage_conversationId_senderId_readAt_idx" ON "SupportMessage"("conversationId", "senderId", "readAt");
CREATE INDEX "SupportAssignment_conversationId_assignedAt_idx" ON "SupportAssignment"("conversationId", "assignedAt");
CREATE INDEX "SupportAssignment_agentId_assignedAt_idx" ON "SupportAssignment"("agentId", "assignedAt");

-- One current support conversation per customer; history can contain any number of closed chats.
CREATE UNIQUE INDEX "SupportConversation_one_open_per_customer_key"
    ON "SupportConversation"("customerId") WHERE "status" <> 'CLOSED';
-- An agent handles one active support conversation at a time.
CREATE UNIQUE INDEX "SupportConversation_one_active_per_agent_key"
    ON "SupportConversation"("assignedAgentId") WHERE "status" = 'ACTIVE' AND "assignedAgentId" IS NOT NULL;

ALTER TABLE "SupportStaff" ADD CONSTRAINT "SupportStaff_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SupportConversation" ADD CONSTRAINT "SupportConversation_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SupportConversation" ADD CONSTRAINT "SupportConversation_assignedAgentId_fkey"
    FOREIGN KEY ("assignedAgentId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_conversationId_fkey"
    FOREIGN KEY ("conversationId") REFERENCES "SupportConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_senderId_fkey"
    FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SupportAssignment" ADD CONSTRAINT "SupportAssignment_conversationId_fkey"
    FOREIGN KEY ("conversationId") REFERENCES "SupportConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SupportAssignment" ADD CONSTRAINT "SupportAssignment_agentId_fkey"
    FOREIGN KEY ("agentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
