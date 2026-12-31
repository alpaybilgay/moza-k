-- External feeds are intentionally outside the editable testimonials collection.
CREATE TABLE external_reviews (
  source TEXT NOT NULL CHECK(source IN ('google','tripadvisor')),
  id TEXT NOT NULL,
  latest INTEGER NOT NULL,
  observed INTEGER NOT NULL,
  position INTEGER NOT NULL,
  doc TEXT NOT NULL CHECK(json_valid(doc)),
  PRIMARY KEY(source,id)
);
CREATE INDEX external_reviews_latest ON external_reviews(source,latest DESC,observed DESC,position,id);

CREATE TABLE review_sync_runs (
  source TEXT NOT NULL CHECK(source IN ('google','tripadvisor')),
  run_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('success','empty','failed')),
  finished INTEGER NOT NULL,
  fetched INTEGER NOT NULL,
  error_code TEXT,
  PRIMARY KEY(source,run_id)
);
CREATE INDEX review_sync_latest ON review_sync_runs(source,finished DESC);
