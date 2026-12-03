import type { ConfigItem } from './hooks/useContent';

export interface HandymanProject {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  category?: string;
}

export interface HandymanContent {
  name: string;
  heroHeading: string;
  heroSlogan: string;
  heroSubtitle: string;
  teamNote: string;
  heroImage: string;
  homeDescription: string;
  servicesHeading: string;
  tradeAdviceHeading: string;
  tradeAdvice: string;
  projectsHeading: string;
  projectsIntro: string;
  contactHeading: string;
  contactSubtitle: string;
  quoteLabel: string;
  areaServed: string;
  phone: string;
  email: string;
  seoTitle: string;
  seoDescription: string;
  canonical: string;
  socialImage: string;
  services: ConfigItem[];
  projects: HandymanProject[];
}

export const HANDYMAN_PATH = '/handyman/';
export const HANDYMAN_URL = 'https://urbanprogroup.com.au/handyman/';

export const DEFAULT_HANDYMAN: HandymanContent = {
  name: "UrbanPro Handyman",
  heroHeading: "Sydney Handyman",
  heroSlogan: "Even small jobs matter.",
  heroSubtitle: "When something needs fixing, fitting or updating, our Sydney handyman team can help. We handle everyday property maintenance and improvements, with clear quotes for homeowners, businesses and strata managers across Greater Sydney.",
  heroImage: "images/handyman-wrench-hero.jpg",
  homeDescription: "Sydney home repairs, installations and property maintenance for homeowners, property managers and strata.",
  servicesHeading: "Handyman services for everyday repairs",
  tradeAdviceHeading: "Handyman or a licensed trade?",
  tradeAdvice: "Start with UrbanPro. We’ll give you practical advice on what our handyman team can handle. If your job needs a licensed plumber or electrician, we’ll explain why and put you in touch with one of the licensed tradespeople we work with.",
  projectsHeading: "Repairs, installations and improvements",
  projectsIntro: "Here’s a look at how we help keep properties in good shape. If you have one job in mind or a whole list that needs attention, tell us what you’d like done and we’ll help you work through it.",
  contactHeading: "Get a quote",
  contactSubtitle: "Tell us what needs fixing and where you’re based. We’ll call you to discuss the job.",
  quoteLabel: "Request a quote",
  areaServed: "Greater Sydney",
  phone: "0434 178 808",
  email: "admin@urbanprogroup.com.au",
  seoTitle: "Sydney Handyman & Property Maintenance | UrbanPro",
  seoDescription: "UrbanPro Handyman provides home repairs, property maintenance, painting, carpentry, tiling and installations across Greater Sydney. Request a quote.",
  canonical: HANDYMAN_URL,
  socialImage: "",
  services: [
    {
      id: "general",
      icon: "Wrench",
      title: "Furniture & everyday repairs",
      subtitle: "Tighten bed frames, repair loose drawer fronts and adjust cupboard hinges."
    },
    {
      id: "maintenance",
      icon: "Building2",
      title: "Property Maintenance",
      subtitle: "Coordinate routine upkeep and repair lists for homes, rentals and strata properties."
    },
    {
      id: "painting",
      icon: "PaintBucket",
      title: "Painting & Plastering",
      subtitle: "Patch dents and holes, make good damaged wall surfaces and touch up paint."
    },
    {
      id: "carpentry",
      icon: "Hammer",
      title: "Carpentry",
      subtitle: "Repair or fit skirting, trims, shelves, cabinet hardware and door fittings."
    },
    {
      id: "tiling",
      icon: "Droplets",
      title: "Tiling & Sealing",
      subtitle: "Replace damaged tiles, renew grout and refresh worn silicone around wet areas."
    },
    {
      id: "installation",
      icon: "Settings",
      title: "Installation Services",
      subtitle: "Put up blinds, hang mirrors, fit shelves and install everyday household fittings."
    },
    {
      id: "improvements",
      icon: "Home",
      title: "Property Improvements",
      subtitle: "Refresh finishes, upgrade storage and improve the way existing spaces work."
    },
    {
      id: "lighting",
      icon: "Lightbulb",
      title: "Light Bulb Replacement",
      subtitle: "Replace accessible light bulbs around the home."
    }
  ],
  projects: [
    { id: "handyman-hinges", title: "Cupboard hinge repair", description: "Worked on the hinges and realigned a laundry cupboard door.", image: "images/handyman-case-hinges.jpg", imageAlt: "Laundry cupboard door before and after hinge work", category: "Furniture & doors" },
    { id: "handyman-bed", title: "Bed frame repair", description: "Replaced a broken timber support under the slats.", image: "images/handyman-case-bed.jpg", imageAlt: "Broken and replaced timber bed frame support", category: "Furniture & doors" },
    { id: "handyman-drawer", title: "Drawer repair", description: "Reattached and aligned a loose kitchen drawer front.", image: "images/handyman-case-drawer.jpg", imageAlt: "Kitchen drawer before and after the front was reattached", category: "Furniture & doors" },
    { id: "handyman-door-frame", title: "Door frame repair", description: "Repaired the damaged edge around a door fitting.", image: "images/handyman-case-door-frame.jpg", imageAlt: "Damaged and repaired edge around a door fitting", category: "Furniture & doors" },
    { id: "handyman-blinds", title: "Roller blind fitting", description: "Fitted roller blinds across apartment windows.", image: "images/handyman-case-blinds.jpg", imageAlt: "Apartment windows before and after roller blinds were fitted", category: "Fittings & installations" },
    { id: "handyman-storage", title: "Laundry shelving", description: "Fitted shoe storage shelves above the laundry sink.", image: "images/handyman-case-storage.jpg", imageAlt: "Laundry nook before and after shoe shelving was fitted", category: "Fittings & installations" },
    { id: "handyman-dryer", title: "Laundry dryer mounting", description: "Repositioned a dryer in a compact laundry nook.", image: "images/handyman-case-dryer.jpg", imageAlt: "Laundry dryer before and after mounting", category: "Fittings & installations" },
    { id: "handyman-rangehood-light", title: "Rangehood light", description: "A kitchen rangehood before and after the light was restored.", image: "images/handyman-case-rangehood-light.jpg", imageAlt: "Rangehood light off before and lit after the work", category: "Fittings & installations" },
    { id: "handyman-basin", title: "Basin replacement", description: "Replaced a damaged bathroom basin.", image: "images/handyman-case-basin.jpg", imageAlt: "Damaged and replacement bathroom basins", category: "Bathroom maintenance" },
    { id: "handyman-ventilation", title: "Bathroom ventilation", description: "A bathroom ceiling before and after work on the vent.", image: "images/handyman-case-ventilation.jpg", imageAlt: "Bathroom ceiling vent before and after the work", category: "Bathroom maintenance" },
    { id: "handyman-garage", title: "Garage floor refresh", description: "Refinished the surface of an existing garage floor.", image: "images/handyman-case-garage.jpg", imageAlt: "Garage floor before and after refinishing", category: "Surface improvements" },
  ],
  teamNote: "Our UrbanPro Group team handles your quote and booking, and stays your point of contact after the job."
};

export const HANDYMAN_LINKS = [
  { label: 'UrbanPro Group', href: '/' },
  { label: 'Plumbing', href: '/#/plumbing' },
  { label: 'Electrical', href: '/#/electrical' },
  { label: 'Building', href: '/#/building-reno' },
];

export function handymanImage(path: string) {
  return path.startsWith('images/') ? '/' + path : path;
}

export function handymanSeo(content: HandymanContent) {
  const canonical = httpsUrl(content.canonical) ?? new URL(HANDYMAN_URL);
  const image = httpsUrl(handymanImage(content.socialImage), canonical.origin)
    ?? httpsUrl(handymanImage(content.heroImage), canonical.origin)
    ?? new URL(handymanImage(DEFAULT_HANDYMAN.heroImage), canonical.origin);
  return {
    title: content.seoTitle,
    description: content.seoDescription,
    canonical: canonical.href,
    image: image.href,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: content.name,
      serviceType: 'Handyman and property maintenance',
      description: content.seoDescription,
      url: canonical.href,
      image: image.href,
      areaServed: { '@type': 'Place', name: content.areaServed },
      provider: {
        '@type': 'Organization',
        '@id': new URL('/#organization', HANDYMAN_URL).href,
        name: 'UrbanPro Group',
        url: new URL('/', HANDYMAN_URL).href,
        telephone: content.phone, email: content.email,
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog', name: content.servicesHeading,
        itemListElement: content.services.filter(service => service.title).map(service => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: service.title, description: service.subtitle },
        })),
      },
    },
  };
}

function httpsUrl(value: string, base?: string) {
  if (!value.trim()) return;
  try {
    const url = new URL(value.trim(), base);
    if (url.protocol === 'https:') return url;
  } catch {
    return;
  }
}
