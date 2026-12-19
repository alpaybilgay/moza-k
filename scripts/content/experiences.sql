-- Repeatable experience content transfer.
-- Existing records are never updated or duplicated.

INSERT INTO experiences(doc)
SELECT json_object(
  '_id', 'experience-troya-masali',
  'title', 'Mozaik Portrelerde Bir Troya Masalı',
  'subtitle', 'Sergi Anlatısı',
  'description', 'Ziyaretçilerin zamanlarına göre değişebilmektedir.

Bu sayı etkinliğin verimli olabilmesi için ideal sayıdır. Fakat bazı gruplar bölünmek istemedikleri için 20-22 kişiye kadar sayı artabilmektedir.',
  'duration', '1.5-2 saat',
  'capacity', 'Maksimum 10 kişi',
  'image', '/rhapsodos_original.jpg',
  'images', json_array(),
  'tags', json_array('Sergi Anlatısı', 'Troya'),
  'features', json_array(),
  'price', 'Fiyat Sorunuz',
  'order', 1,
  'isPublished', json('true'),
  'createdAt', '2026-12-19T00:00:00.000Z',
  'updatedAt', '2026-12-19T00:00:00.000Z'
)
WHERE NOT EXISTS (
  SELECT 1 FROM experiences WHERE id = 'experience-troya-masali'
);

INSERT INTO experiences(doc)
SELECT json_object(
  '_id', 'experience-kendi-mozaik-hediyeni-yap',
  'title', 'Kendi Mozaik Hediyeni Yap',
  'subtitle', 'Mozaik Atölyesi',
  'description', 'Sergi anlatısından sonra mozaik sanatını, felsefesiyle birlikte her adımını, kendi hızınızda deneyimleyerek, seçtiğiniz bir mozaik çalışma yapabilir ve atölyeden çalışmanızla ayrılabilirsiniz.',
  'duration', 'Minumum 3 saat +',
  'capacity', 'Maksimum 4 kişi (Ailelerde 6-7 kişiye çıkabilmektedir.)',
  'image', '/rhapsodos_original.jpg',
  'images', json_array(),
  'tags', json_array('Mozaik Atölyesi', 'Uygulamalı Deneyim'),
  'features', json_array(),
  'price', 'Fiyat Sorunuz',
  'order', 2,
  'isPublished', json('true'),
  'createdAt', '2026-12-19T00:00:00.000Z',
  'updatedAt', '2026-12-19T00:00:00.000Z'
)
WHERE NOT EXISTS (
  SELECT 1 FROM experiences WHERE id = 'experience-kendi-mozaik-hediyeni-yap'
);

INSERT INTO experiences(doc)
SELECT json_object(
  '_id', 'experience-sanatci-performansi',
  'title', 'Sanatçı Performansı',
  'subtitle', 'Canlı Mozaik Yapımı',
  'description', 'Kısa sergi anlatısı ardından, Mozaik üretim aşamaları, önceden hazırlanan örneklerle her bir adım açıklanarak uygulaması yapılmaktadır. İsteyen ziyaretçiler her bir aşamaya katılabilmektedirler.',
  'duration', '1 saat +',
  'capacity', 'Maksimum 10-12 kişi',
  'image', '/rhapsodos_original.jpg',
  'images', json_array(),
  'tags', json_array('Sanatçı Performansı', 'Canlı Uygulama'),
  'features', json_array(),
  'price', 'Fiyat Sorunuz',
  'order', 3,
  'isPublished', json('true'),
  'createdAt', '2026-12-19T00:00:00.000Z',
  'updatedAt', '2026-12-19T00:00:00.000Z'
)
WHERE NOT EXISTS (
  SELECT 1 FROM experiences WHERE id = 'experience-sanatci-performansi'
);
