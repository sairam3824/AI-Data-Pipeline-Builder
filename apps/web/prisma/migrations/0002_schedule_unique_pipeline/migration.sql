-- CreateIndex
CREATE UNIQUE INDEX "Schedule_pipelineId_key" ON "Schedule"("pipelineId");

-- DropIndex (replaced by the unique constraint above)
DROP INDEX IF EXISTS "Schedule_pipelineId_idx";
