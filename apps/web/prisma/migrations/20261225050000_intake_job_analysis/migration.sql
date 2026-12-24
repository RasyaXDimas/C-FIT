CREATE TABLE "intake_profiles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "target_role" TEXT,
    "experience_level" TEXT,
    "years_experience" SMALLINT,
    "preferred_location" TEXT,
    "expected_salary_idr" INTEGER,
    "willing_to_relocate" BOOLEAN,
    "certifications" JSONB NOT NULL DEFAULT '[]',
    "autofilled_fields" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "intake_profiles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "intake_profiles_experience_level_check" CHECK ("experience_level" IN ('intern', 'entry', 'junior', 'mid', 'senior', 'lead')),
    CONSTRAINT "intake_profiles_years_experience_check" CHECK ("years_experience" BETWEEN 0 AND 60),
    CONSTRAINT "intake_profiles_expected_salary_idr_check" CHECK ("expected_salary_idr" >= 0),
    CONSTRAINT "intake_profiles_certifications_check" CHECK (jsonb_typeof("certifications") = 'array'),
    CONSTRAINT "intake_profiles_autofilled_fields_check" CHECK (jsonb_typeof("autofilled_fields") = 'array')
);

CREATE TABLE "job_postings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID,
    "scrape_run_id" UUID,
    "origin" TEXT NOT NULL,
    "source_site" TEXT,
    "source_url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "company_name" TEXT,
    "location" TEXT,
    "employment_level" TEXT,
    "description_markdown" TEXT NOT NULL,
    "requirements" JSONB NOT NULL DEFAULT '[]',
    "benefits" JSONB NOT NULL DEFAULT '[]',
    "is_tech" BOOLEAN,
    "posted_at" TIMESTAMPTZ(3),
    "fetched_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_postings_pkey" PRIMARY KEY ("id"),
    -- A catalog row belongs to nobody and a manual row always has an owner. Anything else is a leak.
    CONSTRAINT "job_postings_origin_owner_check" CHECK (
        ("origin" = 'catalog' AND "user_id" IS NULL) OR ("origin" = 'manual' AND "user_id" IS NOT NULL)
    ),
    CONSTRAINT "job_postings_source_url_check" CHECK (length("source_url") <= 2048),
    CONSTRAINT "job_postings_requirements_check" CHECK (jsonb_typeof("requirements") = 'array'),
    CONSTRAINT "job_postings_benefits_check" CHECK (jsonb_typeof("benefits") = 'array')
);

CREATE TABLE "analysis_runs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "cv_version_id" UUID NOT NULL,
    "job_posting_id" UUID NOT NULL,
    "fit_score" SMALLINT,
    "verdict" TEXT,
    "gaps" JSONB,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "scoring_model" TEXT,
    "latency_ms" INTEGER,
    "failure_reason" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analysis_runs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "analysis_runs_fit_score_check" CHECK ("fit_score" BETWEEN 0 AND 10),
    CONSTRAINT "analysis_runs_verdict_check" CHECK (
        ("fit_score" IS NULL AND "verdict" IS NULL)
        OR ("fit_score" >= 8 AND "verdict" = 'fit')
        OR ("fit_score" BETWEEN 5 AND 7 AND "verdict" = 'improvable')
        OR ("fit_score" < 5 AND "verdict" = 'hard_mismatch')
    ),
    CONSTRAINT "analysis_runs_status_check" CHECK ("status" IN ('pending', 'running', 'succeeded', 'failed')),
    CONSTRAINT "analysis_runs_succeeded_check" CHECK (("status" = 'succeeded') = ("fit_score" IS NOT NULL)),
    CONSTRAINT "analysis_runs_latency_ms_check" CHECK ("latency_ms" >= 0),
    CONSTRAINT "analysis_runs_failure_reason_check" CHECK ("failure_reason" IS NULL OR "status" = 'failed')
);

CREATE UNIQUE INDEX "intake_profiles_user_id_key" ON "intake_profiles"("user_id");
-- One row per URL in the shared catalog, and one per URL for each owner. A single unique index over
-- both would let one account's pasted link block, or expose itself to, another account.
CREATE UNIQUE INDEX "job_postings_catalog_source_url_key" ON "job_postings"("source_url") WHERE "origin" = 'catalog';
CREATE UNIQUE INDEX "job_postings_manual_source_url_key" ON "job_postings"("user_id", "source_url") WHERE "origin" = 'manual';
CREATE INDEX "job_postings_origin_posted_at_idx" ON "job_postings"("origin", "posted_at" DESC);
CREATE INDEX "job_postings_user_id_created_at_idx" ON "job_postings"("user_id", "created_at" DESC);
CREATE INDEX "job_postings_scrape_run_id_idx" ON "job_postings"("scrape_run_id");
CREATE INDEX "analysis_runs_user_id_created_at_idx" ON "analysis_runs"("user_id", "created_at" DESC);
CREATE INDEX "analysis_runs_cv_version_id_job_posting_id_idx" ON "analysis_runs"("cv_version_id", "job_posting_id");
CREATE INDEX "analysis_runs_job_posting_id_idx" ON "analysis_runs"("job_posting_id");

ALTER TABLE "intake_profiles" ADD CONSTRAINT "intake_profiles_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "analysis_runs" ADD CONSTRAINT "analysis_runs_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "analysis_runs" ADD CONSTRAINT "analysis_runs_cv_version_id_fkey"
    FOREIGN KEY ("cv_version_id") REFERENCES "cv_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "analysis_runs" ADD CONSTRAINT "analysis_runs_job_posting_id_fkey"
    FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
