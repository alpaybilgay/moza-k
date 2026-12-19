-- Repeatable press content transfer.
-- Existing records are never updated or duplicated.
INSERT INTO press(doc)
SELECT json_object(
  '_id', 'press-troya-masali-sergisi',
  'title', 'Mozaik Portrelerde Bir Troya Masalı Ziyaretçilerle Buluşuyor',
  'source', 'Rhapsodos Mozaik',
  'date', '19 Aralık 2026',
  'excerpt', 'Troya anlatısını 43 mozaik portre üzerinden izleyen sürekli sergi, Çanakkale tarihî kent merkezindeki Rhapsodos Mozaik Sergi Evi ve Atölyesi’nde ziyaretçilerle buluşuyor.',
  'image', '/rhapsodos_original.jpg',
  'url', '#',
  'isPublished', json('true'),
  'featured', json('true'),
  'createdAt', '2026-12-19T00:00:00.000Z',
  'updatedAt', '2026-12-19T00:00:00.000Z'
)
WHERE NOT EXISTS (
  SELECT 1 FROM press WHERE id = 'press-troya-masali-sergisi'
);
