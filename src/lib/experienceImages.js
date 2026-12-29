// Older imports used the site logo as the required cover even when photos exist.
export function experienceImages(exp, reservation = false) {
  const covers = reservation
    ? [exp.reservationImage, exp.detailImage, exp.image]
    : [exp.image, exp.reservationImage, exp.detailImage];
  const urls = [...new Set([...covers, ...(exp.images || [])].filter(Boolean))];
  const photos = urls.filter(url => !/\/(rhapsodos_original\.jpg|rhapsodos-logo\.webp)(?:[?#]|$)/i.test(url));
  return photos.length ? photos : urls;
}
