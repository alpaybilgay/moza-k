-- JSON retains original ObjectIds, timestamps, optional fields and image order.
CREATE TABLE admins (
 id TEXT PRIMARY KEY NOT NULL, email TEXT UNIQUE NOT NULL COLLATE NOCASE,
 salt TEXT, verifier TEXT, profile TEXT NOT NULL CHECK(json_valid(profile))
);
CREATE TABLE sessions (
 digest TEXT PRIMARY KEY NOT NULL, admin TEXT NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
 expires INTEGER NOT NULL
);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE limits (key TEXT PRIMARY KEY NOT NULL, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX limit_expiry ON limits(expires);
CREATE TABLE blogs (
 doc TEXT NOT NULL CHECK(json_valid(doc)),
 id TEXT GENERATED ALWAYS AS (json_extract(doc,'$._id')) STORED UNIQUE NOT NULL,
 slug TEXT GENERATED ALWAYS AS (json_extract(doc,'$.slug')) STORED UNIQUE NOT NULL,
 published INTEGER GENERATED ALWAYS AS (json_extract(doc,'$.published')) STORED NOT NULL CHECK(published IN (0,1)),
 created TEXT GENERATED ALWAYS AS (json_extract(doc,'$.createdAt')) STORED
);
CREATE INDEX published_blogs ON blogs(published,created DESC);
CREATE TABLE press (
 doc TEXT NOT NULL CHECK(json_valid(doc)),
 id TEXT GENERATED ALWAYS AS (json_extract(doc,'$._id')) STORED UNIQUE NOT NULL,
 published INTEGER GENERATED ALWAYS AS (json_extract(doc,'$.isPublished')) STORED NOT NULL CHECK(published IN (0,1)),
 featured INTEGER GENERATED ALWAYS AS (json_extract(doc,'$.featured')) STORED,
 created TEXT GENERATED ALWAYS AS (json_extract(doc,'$.createdAt')) STORED
);
CREATE INDEX published_press ON press(published,featured DESC,created DESC);
CREATE TABLE experiences (
 doc TEXT NOT NULL CHECK(json_valid(doc)),
 id TEXT GENERATED ALWAYS AS (json_extract(doc,'$._id')) STORED UNIQUE NOT NULL,
 position INTEGER GENERATED ALWAYS AS (json_extract(doc,'$.order')) STORED
);
CREATE INDEX experience_order ON experiences(position);
CREATE TABLE settings (
 doc TEXT NOT NULL CHECK(json_valid(doc)),
 id TEXT GENERATED ALWAYS AS (json_extract(doc,'$._id')) STORED UNIQUE NOT NULL,
 name TEXT GENERATED ALWAYS AS (json_extract(doc,'$.key')) STORED UNIQUE NOT NULL
);
CREATE TABLE testimonials (
 doc TEXT NOT NULL CHECK(json_valid(doc)),
 id TEXT GENERATED ALWAYS AS (json_extract(doc,'$._id')) STORED UNIQUE NOT NULL,
 parent TEXT GENERATED ALWAYS AS (json_extract(doc,'$.parentId')) STORED REFERENCES testimonials(id) ON DELETE CASCADE,
 google TEXT GENERATED ALWAYS AS (json_extract(doc,'$.googleId')) STORED,
 status TEXT GENERATED ALWAYS AS (json_extract(doc,'$.status')) STORED NOT NULL CHECK(status IN ('pending','approved','rejected')),
 created TEXT GENERATED ALWAYS AS (json_extract(doc,'$.createdAt')) STORED,
 CHECK(parent IS NULL OR google IS NULL),
 CHECK(json_extract(doc,'$.rating') BETWEEN 1 AND 5 OR json_extract(doc,'$.rating') IS NULL)
);
CREATE INDEX review_feed ON testimonials(status,created DESC);
CREATE INDEX replies ON testimonials(parent,status);
CREATE INDEX google_replies ON testimonials(google,status);
CREATE TABLE media (
 key TEXT PRIMARY KEY NOT NULL, url TEXT UNIQUE NOT NULL, mime TEXT NOT NULL,
 bytes INTEGER NOT NULL CHECK(bytes>0), created TEXT NOT NULL, owner TEXT
);
CREATE TABLE visits (
 doc TEXT NOT NULL CHECK(json_valid(doc)),
 id TEXT GENERATED ALWAYS AS (json_extract(doc,'$._id')) STORED UNIQUE NOT NULL,
 at TEXT GENERATED ALWAYS AS (json_extract(doc,'$.visitedAt')) STORED NOT NULL,
 path TEXT GENERATED ALWAYS AS (json_extract(doc,'$.path')) STORED NOT NULL
);
CREATE INDEX visit_time ON visits(at DESC);
CREATE INDEX visit_path ON visits(path);
CREATE TABLE daily (day TEXT NOT NULL,path TEXT NOT NULL,n INTEGER NOT NULL, PRIMARY KEY(day,path));
CREATE TRIGGER count_visit AFTER INSERT ON visits BEGIN
 INSERT INTO daily VALUES(date(new.at,'+3 hours'),new.path,1)
 ON CONFLICT(day,path) DO UPDATE SET n=n+1;
END;
