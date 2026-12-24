CREATE TABLE "job_searches" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "cv_version_id" UUID NOT NULL,
    "query_params" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "candidate_count" INTEGER NOT NULL DEFAULT 0,
    "result_count" INTEGER NOT NULL DEFAULT 0,
    "failure_reason" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_searches_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "job_searches_status_check" CHECK ("status" IN ('pending', 'running', 'succeeded', 'failed')),
    CONSTRAINT "job_searches_candidate_count_check" CHECK ("candidate_count" >= 0),
    CONSTRAINT "job_searches_result_count_check" CHECK ("result_count" >= 0),
    CONSTRAINT "job_searches_failure_reason_check" CHECK ("failure_reason" IS NULL OR "status" = 'failed')
);

CREATE TABLE "job_search_results" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "job_search_id" UUID NOT NULL,
    "job_posting_id" UUID NOT NULL,
    "fit_score" SMALLINT NOT NULL,
    "verdict" TEXT NOT NULL,
    "rank" SMALLINT NOT NULL,
    "low_score" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_search_results_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "job_search_results_fit_score_check" CHECK ("fit_score" BETWEEN 0 AND 10),
    CONSTRAINT "job_search_results_verdict_check" CHECK (
        ("fit_score" >= 8 AND "verdict" = 'fit')
        OR ("fit_score" BETWEEN 5 AND 7 AND "verdict" = 'improvable')
        OR ("fit_score" < 5 AND "verdict" = 'hard_mismatch')
    ),
    CONSTRAINT "job_search_results_rank_check" CHECK ("rank" >= 1)
);

CREATE TABLE "scrape_runs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "triggered_by_user_id" UUID,
    "status" TEXT NOT NULL DEFAULT 'queued',
    "sites" JSONB NOT NULL DEFAULT '[]',
    "since_days" SMALLINT NOT NULL DEFAULT 30,
    "postings_added" INTEGER NOT NULL DEFAULT 0,
    "postings_skipped" INTEGER NOT NULL DEFAULT 0,
    "postings_purged" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMPTZ(3),
    "finished_at" TIMESTAMPTZ(3),
    "error" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scrape_runs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "scrape_runs_status_check" CHECK ("status" IN ('queued', 'running', 'succeeded', 'failed')),
    CONSTRAINT "scrape_runs_sites_check" CHECK (jsonb_typeof("sites") = 'array'),
    CONSTRAINT "scrape_runs_since_days_check" CHECK ("since_days" > 0),
    CONSTRAINT "scrape_runs_postings_check" CHECK ("postings_added" >= 0 AND "postings_skipped" >= 0 AND "postings_purged" >= 0),
    CONSTRAINT "scrape_runs_finished_at_check" CHECK (("status" IN ('succeeded', 'failed')) = ("finished_at" IS NOT NULL)),
    CONSTRAINT "scrape_runs_error_check" CHECK ("error" IS NULL OR "status" = 'failed')
);

CREATE TABLE "scrape_log_entries" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "scrape_run_id" UUID NOT NULL,
    "seq" INTEGER NOT NULL,
    "level" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scrape_log_entries_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "scrape_log_entries_seq_check" CHECK ("seq" >= 1),
    CONSTRAINT "scrape_log_entries_level_check" CHECK ("level" IN ('info', 'warn', 'error'))
);

CREATE INDEX "job_searches_user_id_created_at_idx" ON "job_searches"("user_id", "created_at" DESC);
CREATE INDEX "job_searches_cv_version_id_idx" ON "job_searches"("cv_version_id");
CREATE UNIQUE INDEX "job_search_results_job_search_id_rank_key" ON "job_search_results"("job_search_id", "rank");
CREATE INDEX "job_search_results_job_posting_id_idx" ON "job_search_results"("job_posting_id");
CREATE INDEX "scrape_runs_status_created_at_idx" ON "scrape_runs"("status", "created_at" DESC);
CREATE INDEX "scrape_runs_triggered_by_user_id_idx" ON "scrape_runs"("triggered_by_user_id");
-- At most one open run. Indexing a constant, not `status`: a unique index on `status` would still
-- allow one queued and one running row at the same time.
CREATE UNIQUE INDEX "scrape_runs_one_open_key" ON "scrape_runs"((true)) WHERE "status" IN ('queued', 'running');
CREATE UNIQUE INDEX "scrape_log_entries_scrape_run_id_seq_key" ON "scrape_log_entries"("scrape_run_id", "seq");
CREATE INDEX "scrape_log_entries_scrape_run_id_created_at_idx" ON "scrape_log_entries"("scrape_run_id", "created_at");

ALTER TABLE "job_searches" ADD CONSTRAINT "job_searches_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_searches" ADD CONSTRAINT "job_searches_cv_version_id_fkey"
    FOREIGN KEY ("cv_version_id") REFERENCES "cv_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_search_results" ADD CONSTRAINT "job_search_results_job_search_id_fkey"
    FOREIGN KEY ("job_search_id") REFERENCES "job_searches"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_search_results" ADD CONSTRAINT "job_search_results_job_posting_id_fkey"
    FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "scrape_runs" ADD CONSTRAINT "scrape_runs_triggered_by_user_id_fkey"
    FOREIGN KEY ("triggered_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "scrape_log_entries" ADD CONSTRAINT "scrape_log_entries_scrape_run_id_fkey"
    FOREIGN KEY ("scrape_run_id") REFERENCES "scrape_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_scrape_run_id_fkey"
    FOREIGN KEY ("scrape_run_id") REFERENCES "scrape_runs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
