export const SUPPORT_EMAIL = 'soporte@redepor.com';
export const SUPPORT_WHATSAPP = { number: '51925075598', display: '+51 925 075 598' };
export const SUPPORT_HOURS = 'Lunes a sábado, de 8:00 a. m. a 8:00 p. m. (hora de Perú)';

// Link de WhatsApp de soporte con el mensaje ya escrito
export const toWhatsAppUrl = (text: string): string =>
    `https://wa.me/${SUPPORT_WHATSAPP.number}?text=${encodeURIComponent(text)}`;
