-- AlterTable
ALTER TABLE "user" ADD COLUMN     "deletedAt" TIMESTAMP(6),
ALTER COLUMN "updatedAt" DROP NOT NULL;
