import { SOCIAL } from './social';

// Data kontak dibaca dari environment (.env / Build variables Cloudflare).
// Nilai setelah "||" adalah cadangan jika variabel tidak terisi.
// Semua nilai ini bersifat publik (tampil di situs / access key Web3Forms bersifat public).


const waNumber = (import.meta.env.VITE_WHATSAPP_NUMBER || '6285931418013').replace(/\D/g, '');

const formatPhone = (n) => {
  if (n.startsWith('62')) {
    const rest = n.slice(2);
    return `+62 ${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return `+${n}`;
};

export const SITE = {
  name: 'Sumber Rejeki Tech',
  url: (import.meta.env.VITE_SITE_URL || 'https://sumberrejekitech.web.id').replace(/\/$/, ''),
  email: import.meta.env.VITE_CONTACT_EMAIL || 'sumberrejekitechofficial@gmail.com',
  whatsapp: waNumber,
  phoneDisplay: formatPhone(waNumber),
  social: SOCIAL,
  web3formsKey: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '',
};

export const formServiceConfigured = Boolean(SITE.web3formsKey);

export const waLink = (text) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
