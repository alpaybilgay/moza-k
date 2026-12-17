CREATE INDEX approved_media ON testimonials(json_extract(doc,'$.image')) WHERE status='approved';
CREATE INDEX visible_experiences ON experiences(position,id) WHERE json_extract(doc,'$.isPublished') IS NOT 0;
