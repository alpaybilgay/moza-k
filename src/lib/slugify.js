export function slugify(text) {
  if (!text) return "";
  
  const trMap = {
    'ç': 'c', 'Ç': 'c',
    'ğ': 'g', 'Ğ': 'g',
    'ı': 'i', 'I': 'i',
    'İ': 'i',
    'ö': 'o', 'Ö': 'o',
    'ş': 's', 'Ş': 's',
    'ü': 'u', 'Ü': 'u',
    'â': 'a', 'Â': 'a',
    'ê': 'e', 'Ê': 'e',
    'î': 'i', 'Î': 'i',
    'ô': 'o', 'Ô': 'o',
    'û': 'u', 'Û': 'u',
    'g̃': 'g', 'g̃': 'g'
  };

  let slug = text.toString().toLowerCase().trim();
  
  // Replace Turkish letters
  for (let key in trMap) {
    slug = slug.replace(new RegExp(key, 'g'), trMap[key]);
  }
  
  return slug
    .replace(/\s+/g, '-')         // Replace spaces with -
    .replace(/[^\w\-]+/g, '')     // Remove all non-word chars
    .replace(/\-\-+/g, '-')       // Replace multiple - with single -
    .replace(/^-+/, '')           // Trim - from start
    .replace(/-+$/, '');          // Trim - from end
}
