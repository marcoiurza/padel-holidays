export const siteUrl = "https://padel-holidays.com";
export const siteName = "Padel Holidays";
export const helloEmail = "hello@padel-holidays.com";
export const instagramUrl = "https://www.instagram.com/padel.holidays/";
export const mailSubject = "Padel Holidays domains";
export const mailtoHref = `mailto:${helloEmail}?subject=${encodeURIComponent(mailSubject)}`;

export const pageTitle = "Padel Holidays is closing · Domains for sale";
export const pageDescription =
  "Padel Holidays is closing down in 2027. Thank you to everyone who played, travelled and laughed with us. Our domains are for sale as one package. Open to offers.";

export const domains = [
  "padel-holidays.com",
  "padel-holidays.net",
  "padel-holidays.org",
  "padel-holidays.co",
  "padel-holidays.xyz"
] as const;

export function canonical() {
  return `${siteUrl}/`;
}

export function organisationJsonLd() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl,
    email: helloEmail,
    logo: `${siteUrl}/icon-512.png`,
    image: `${siteUrl}/og.jpg`,
    description: pageDescription
  }).replace(/</g, "\\u003c");
}
