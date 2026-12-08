export const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const siteConfig = {
  name: "Sira",
  tagline: "Réservez votre billet de car au Burkina Faso",
  description:
    "Comparez les départs, choisissez votre place et recevez votre billet avec QR code. Réservation de billets de car entre les grandes villes du Burkina Faso.",
  locale: "fr",
  demo: false,

};