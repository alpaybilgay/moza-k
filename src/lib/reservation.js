export const reservationPath = (id) =>
  id ? "/rezervasyon?atolye=" + encodeURIComponent(id) : "/rezervasyon";

export function reservationWhatsApp(title) {
  const subject = title
    ? `Rhapsodos Mozaik'teki “${title}” atölyesi`
    : "Rhapsodos Mozaik";
  const message = `Merhaba Emine Hanım, ${subject} için ziyaret/atölye rezervasyonu yaptırmak istiyorum. Uygun gün ve saatler hakkında bilgi alabilir miyim?`;
  return "https://wa.me/905306010639?text=" + encodeURIComponent(message);
}
