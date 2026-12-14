-- AlterTable
ALTER TABLE "users" ADD COLUMN     "notifyInactiveStudents" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyOverduePayments" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifyStudentWorkouts" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "telegramDigestAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "workouts_groups" ADD COLUMN     "assignedById" TEXT;

-- CreateTable
CREATE TABLE "telegram_link_codes" (
    "code" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "telegram_link_codes_pkey" PRIMARY KEY ("code")
);

-- CreateIndex
CREATE UNIQUE INDEX "telegram_link_codes_userId_key" ON "telegram_link_codes"("userId");

-- AddForeignKey
ALTER TABLE "workouts_groups" ADD CONSTRAINT "workouts_groups_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "telegram_link_codes" ADD CONSTRAINT "telegram_link_codes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
