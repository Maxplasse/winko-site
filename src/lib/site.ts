// Réglages globaux du site (en Webflow : Site settings / custom code).

// Lien de repli des boutons « Télécharger l'app » (sans JavaScript ou appareil ni iPhone ni Android) :
// l'App Store. Avec JavaScript : popup QR codes sur desktop, bon store sur mobile.
export const APP_URL = 'https://apps.apple.com/fr/app/id6785553304';

// Liens des stores pour le lien intelligent sur mobile (repris de winko.io).
export const APP_STORE_URL = 'https://apps.apple.com/fr/app/id6785553304';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.ariane.app';

export const NAV = [
  { label: 'Professionnels', href: '/retail/professionnels' },
  { label: 'Entreprises', href: '/retail/entreprises' },
  { label: 'Contact', href: '/contact' },
];

export const LEGAL_DOCS = [
  { href: '/mentions-legales', title: 'Mentions légales', short: 'Mentions légales' },
  { href: '/confidentialite', title: 'Politique de confidentialité', short: 'Confidentialité' },
  { href: '/cookies', title: 'Politique cookies', short: 'Cookies' },
  { href: '/cgu', title: 'Conditions générales d’utilisation', short: 'CGU' },
];

// Réseaux sociaux (footer, colonne « Nous suivre »).
export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/company/winko-retail/',
  facebook: 'https://www.facebook.com/p/Winko-61591815674630/',
  instagram: 'https://www.instagram.com/winko_retail/',
};

/** Témoignages (S27) masqués tant qu'aucun vrai témoignage n'est fourni (Webflow : section en visibilité « off »). */
export const SHOW_TESTIMONIALS = false;
