CREATE TABLE "cv_documents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "original_filename" TEXT NOT NULL,
    "source_format" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "detected_role" TEXT,
    "detected_role_confidence" SMALLINT,
    "is_tech" BOOLEAN,
    "preferred_role" TEXT,
    "preferred_role_text" TEXT,
    "role_confirmed_at" TIMESTAMPTZ(3),
    "locked_at" TIMESTAMPTZ(3),
    "archived_at" TIMESTAMPTZ(3),
    "uploaded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "binary_deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cv_documents_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "cv_documents_source_format_check" CHECK ("source_format" IN ('pdf', 'png', 'jpg', 'jpeg')),
    CONSTRAINT "cv_documents_size_bytes_check" CHECK ("size_bytes" > 0 AND "size_bytes" <= 5242880),
    CONSTRAINT "cv_documents_status_check" CHECK ("status" IN ('active', 'archived')),
    CONSTRAINT "cv_documents_archived_at_check" CHECK (("status" = 'archived') = ("archived_at" IS NOT NULL)),
    CONSTRAINT "cv_documents_detected_role_check" CHECK ("detected_role" IN ('frontend', 'backend', 'fullstack', 'mobile', 'data', 'devops', 'qa', 'ui_ux', 'ml_ai', 'security', 'non_tech')),
    CONSTRAINT "cv_documents_detected_role_confidence_check" CHECK ("detected_role_confidence" BETWEEN 0 AND 100),
    CONSTRAINT "cv_documents_preferred_role_check" CHECK ("preferred_role" IN ('frontend', 'backend', 'fullstack', 'mobile', 'data', 'devops', 'qa', 'ui_ux', 'ml_ai', 'security', 'non_tech'))
);

CREATE TABLE "cv_versions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cv_document_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "version_number" SMALLINT NOT NULL,
    "fidelity" TEXT NOT NULL,
    "rendered_html_ciphertext" BYTEA NOT NULL,
    "rendered_html_iv" TEXT NOT NULL,
    "rendered_html_tag" TEXT NOT NULL,
    "rendered_html_key_version" TEXT NOT NULL DEFAULT 'v1',
    "layout_metrics" JSONB NOT NULL DEFAULT '{}',
    "parse_status" TEXT NOT NULL DEFAULT 'pending',
    "parse_confidence" SMALLINT,
    "parse_failure_reason" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cv_versions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "cv_versions_version_number_check" CHECK ("version_number" BETWEEN 1 AND 4),
    CONSTRAINT "cv_versions_fidelity_check" CHECK ("fidelity" IN ('precise', 'approximate')),
    CONSTRAINT "cv_versions_layout_metrics_check" CHECK (jsonb_typeof("layout_metrics") = 'object'),
    CONSTRAINT "cv_versions_parse_status_check" CHECK ("parse_status" IN ('pending', 'running', 'succeeded', 'failed')),
    CONSTRAINT "cv_versions_parse_confidence_check" CHECK ("parse_confidence" BETWEEN 0 AND 100),
    CONSTRAINT "cv_versions_parse_failure_reason_check" CHECK ("parse_failure_reason" IS NULL OR "parse_status" = 'failed')
);

-- One active CV per account (DD-ERD-02). Prisma cannot express a partial index.
CREATE UNIQUE INDEX "cv_documents_one_active_per_user_key" ON "cv_documents"("user_id") WHERE "status" = 'active';
CREATE INDEX "cv_documents_user_id_status_idx" ON "cv_documents"("user_id", "status");
CREATE UNIQUE INDEX "cv_versions_cv_document_id_version_number_key" ON "cv_versions"("cv_document_id", "version_number");
CREATE INDEX "cv_versions_cv_document_id_idx" ON "cv_versions"("cv_document_id");
CREATE INDEX "cv_versions_user_id_created_at_idx" ON "cv_versions"("user_id", "created_at" DESC);

ALTER TABLE "cv_documents" ADD CONSTRAINT "cv_documents_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cv_versions" ADD CONSTRAINT "cv_versions_cv_document_id_fkey"
    FOREIGN KEY ("cv_document_id") REFERENCES "cv_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cv_versions" ADD CONSTRAINT "cv_versions_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
