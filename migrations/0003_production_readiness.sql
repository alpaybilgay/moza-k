DROP INDEX visit_path;

ALTER TABLE media ADD COLUMN storage TEXT NOT NULL DEFAULT 'legacy'
  CHECK(storage IN ('legacy', 'private'));
CREATE INDEX review_image_ref ON testimonials(json_extract(doc,'$.image'));
