-- Retain published URLs and reserve previous slugs for the same record.
-- Keep aliases after deletion so an old link cannot acquire unrelated content.
CREATE TABLE content_slugs (
  kind TEXT NOT NULL,
  slug TEXT NOT NULL,
  content_id TEXT NOT NULL,
  PRIMARY KEY (kind, slug)
) WITHOUT ROWID;

INSERT INTO content_slugs SELECT 'blogs', slug, id FROM blogs;

CREATE TRIGGER blogs_seo_slug_insert AFTER INSERT ON blogs
BEGIN
  INSERT INTO content_slugs VALUES ('blogs', new.slug, new.id)
  ON CONFLICT (kind, slug) DO NOTHING;
  SELECT RAISE(ABORT, 'SEO slug already reserved') WHERE EXISTS (
    SELECT 1 FROM content_slugs
    WHERE kind = 'blogs' AND slug = new.slug AND content_id <> new.id
  );
END;

CREATE TRIGGER blogs_seo_slug_update AFTER UPDATE ON blogs
WHEN new.slug IS NOT old.slug
BEGIN
  INSERT INTO content_slugs VALUES ('blogs', new.slug, new.id)
  ON CONFLICT (kind, slug) DO NOTHING;
  SELECT RAISE(ABORT, 'SEO slug already reserved') WHERE EXISTS (
    SELECT 1 FROM content_slugs
    WHERE kind = 'blogs' AND slug = new.slug AND content_id <> new.id
  );
END;
INSERT INTO content_slugs SELECT 'press', coalesce(nullif(json_extract(doc,'$.slug'),''), id), id FROM press;

CREATE TRIGGER press_seo_slug_insert AFTER INSERT ON press
BEGIN
  INSERT INTO content_slugs VALUES ('press', coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id), new.id)
  ON CONFLICT (kind, slug) DO NOTHING;
  SELECT RAISE(ABORT, 'SEO slug already reserved') WHERE EXISTS (
    SELECT 1 FROM content_slugs
    WHERE kind = 'press' AND slug = coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id) AND content_id <> new.id
  );
END;

CREATE TRIGGER press_seo_slug_update AFTER UPDATE ON press
WHEN coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id) IS NOT coalesce(nullif(json_extract(old.doc,'$.slug'),''), old.id)
BEGIN
  INSERT INTO content_slugs VALUES ('press', coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id), new.id)
  ON CONFLICT (kind, slug) DO NOTHING;
  SELECT RAISE(ABORT, 'SEO slug already reserved') WHERE EXISTS (
    SELECT 1 FROM content_slugs
    WHERE kind = 'press' AND slug = coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id) AND content_id <> new.id
  );
END;
INSERT INTO content_slugs SELECT 'experiences', coalesce(nullif(json_extract(doc,'$.slug'),''), id), id FROM experiences;

CREATE TRIGGER experiences_seo_slug_insert AFTER INSERT ON experiences
BEGIN
  INSERT INTO content_slugs VALUES ('experiences', new.id, new.id)
  ON CONFLICT (kind, slug) DO NOTHING;
  SELECT RAISE(ABORT, 'SEO slug already reserved') WHERE EXISTS (
    SELECT 1 FROM content_slugs WHERE kind = 'experiences' AND slug = new.id AND content_id <> new.id
  );
  INSERT INTO content_slugs VALUES ('experiences', coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id), new.id)
  ON CONFLICT (kind, slug) DO NOTHING;
  SELECT RAISE(ABORT, 'SEO slug already reserved') WHERE EXISTS (
    SELECT 1 FROM content_slugs
    WHERE kind = 'experiences' AND slug = coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id) AND content_id <> new.id
  );
END;

CREATE TRIGGER experiences_seo_slug_update AFTER UPDATE ON experiences
WHEN coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id) IS NOT coalesce(nullif(json_extract(old.doc,'$.slug'),''), old.id)
BEGIN
  INSERT INTO content_slugs VALUES ('experiences', coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id), new.id)
  ON CONFLICT (kind, slug) DO NOTHING;
  SELECT RAISE(ABORT, 'SEO slug already reserved') WHERE EXISTS (
    SELECT 1 FROM content_slugs
    WHERE kind = 'experiences' AND slug = coalesce(nullif(json_extract(new.doc,'$.slug'),''), new.id) AND content_id <> new.id
  );
END;
