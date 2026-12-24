CREATE TABLE "cv_reviews" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cv_version_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "previous_review_id" UUID,
    "target_role" TEXT NOT NULL,
    "rating" SMALLINT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "summary" TEXT,
    "scoring_model" TEXT,
    "latency_ms" INTEGER,
    "failure_reason" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cv_reviews_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "cv_reviews_target_role_check" CHECK ("target_role" IN ('frontend', 'backend', 'fullstack', 'mobile', 'data', 'devops', 'qa', 'ui_ux', 'ml_ai', 'security', 'non_tech')),
    CONSTRAINT "cv_reviews_rating_check" CHECK ("rating" BETWEEN 0 AND 100),
    CONSTRAINT "cv_reviews_status_check" CHECK ("status" IN ('pending', 'done', 'failed')),
    CONSTRAINT "cv_reviews_done_rating_check" CHECK ("status" <> 'done' OR "rating" IS NOT NULL),
    CONSTRAINT "cv_reviews_latency_ms_check" CHECK ("latency_ms" >= 0),
    CONSTRAINT "cv_reviews_failure_reason_check" CHECK ("failure_reason" IS NULL OR "status" = 'failed')
);

CREATE TABLE "markers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cv_review_id" UUID NOT NULL,
    "parent_marker_id" UUID,
    "render_anchor_selector" TEXT NOT NULL,
    "render_anchor_start" INTEGER NOT NULL,
    "render_anchor_end" INTEGER NOT NULL,
    "anchor_excerpt" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "score" SMALLINT NOT NULL,
    "problem" TEXT NOT NULL,
    "suggestion" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "major_reason" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "markers_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "markers_render_anchor_check" CHECK ("render_anchor_start" >= 0 AND "render_anchor_end" >= "render_anchor_start"),
    CONSTRAINT "markers_category_check" CHECK ("category" IN ('content', 'layout')),
    CONSTRAINT "markers_score_check" CHECK ("score" BETWEEN 0 AND 10),
    CONSTRAINT "markers_suggestion_check" CHECK (btrim("suggestion") <> ''),
    CONSTRAINT "markers_source_check" CHECK ("source" IN ('llm', 'rule')),
    CONSTRAINT "markers_origin_check" CHECK ("origin" IN ('initial', 'continuation', 'major')),
    CONSTRAINT "markers_major_reason_check" CHECK (("origin" = 'major') = ("major_reason" IS NOT NULL))
);

CREATE TABLE "critique_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "marker_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "evaluated_in_version_id" UUID,
    "status" TEXT NOT NULL DEFAULT 'open',
    "user_checked" BOOLEAN NOT NULL DEFAULT false,
    "evaluated_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "critique_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "critique_items_status_check" CHECK ("status" IN ('open', 'fulfilled', 'not_fulfilled')),
    CONSTRAINT "critique_items_evaluated_at_check" CHECK (("status" = 'open') = ("evaluated_at" IS NULL))
);

CREATE UNIQUE INDEX "cv_reviews_cv_version_id_key" ON "cv_reviews"("cv_version_id");
CREATE INDEX "cv_reviews_user_id_created_at_idx" ON "cv_reviews"("user_id", "created_at" DESC);
CREATE INDEX "cv_reviews_previous_review_id_idx" ON "cv_reviews"("previous_review_id");
CREATE INDEX "markers_cv_review_id_idx" ON "markers"("cv_review_id");
CREATE INDEX "markers_parent_marker_id_idx" ON "markers"("parent_marker_id");
CREATE UNIQUE INDEX "critique_items_marker_id_key" ON "critique_items"("marker_id");
CREATE INDEX "critique_items_user_id_status_idx" ON "critique_items"("user_id", "status");
CREATE INDEX "critique_items_evaluated_in_version_id_idx" ON "critique_items"("evaluated_in_version_id");

ALTER TABLE "cv_reviews" ADD CONSTRAINT "cv_reviews_cv_version_id_fkey"
    FOREIGN KEY ("cv_version_id") REFERENCES "cv_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cv_reviews" ADD CONSTRAINT "cv_reviews_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cv_reviews" ADD CONSTRAINT "cv_reviews_previous_review_id_fkey"
    FOREIGN KEY ("previous_review_id") REFERENCES "cv_reviews"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "markers" ADD CONSTRAINT "markers_cv_review_id_fkey"
    FOREIGN KEY ("cv_review_id") REFERENCES "cv_reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "markers" ADD CONSTRAINT "markers_parent_marker_id_fkey"
    FOREIGN KEY ("parent_marker_id") REFERENCES "markers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "critique_items" ADD CONSTRAINT "critique_items_marker_id_fkey"
    FOREIGN KEY ("marker_id") REFERENCES "markers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "critique_items" ADD CONSTRAINT "critique_items_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "critique_items" ADD CONSTRAINT "critique_items_evaluated_in_version_id_fkey"
    FOREIGN KEY ("evaluated_in_version_id") REFERENCES "cv_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
