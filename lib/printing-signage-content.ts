export type PrintingSignageService = {
  section?: "printing" | "signage";
  title: string;
  tag: string;
  description: string;
  items: string[];
  image: string;
  enabled: boolean;
};

export const printingSignageDefaults = {
  eyebrow: "PRINTING · SIGNAGE · BRAND VISIBILITY",
  title: "Make your brand impossible to miss.",
  description: "From print-ready artwork and promotional banners to shop boards and outdoor signage, Anaira helps businesses bring their visual identity into the real world.",
  heroImage: "/images/homepage/anaira-workspace.jpg",
  heroMark: "PRINT · SIGN · DISPLAY",
  proofItems: ["Purpose-led design", "Print-aware artwork", "Clear communication"],
  heroOverlayColor: "#071f15",
  heroOverlayOpacity: 82,
  introEyebrow: "ANAIRA PRINT & SIGN STUDIO",
  introTitle: "Design that works beyond the screen.",
  intro: "A strong visual presence needs more than a good design. It needs the right format, clear artwork and careful preparation for the place where people will see it. Anaira brings graphic design and print knowledge together for business, retail, hospitality and event communication.",
  printEyebrow: "WHAT WE CREATE",
  printTitle: "Printing & promotional materials",
  printDescription: "Clear, consistent print communication for everyday business needs, campaigns and events.",
  signageEyebrow: "MAKE YOUR LOCATION STAND OUT",
  signageTitle: "Signage & outdoor visibility",
  signageDescription: "Help customers recognise your business with visible, brand-led shop and outdoor signage.",
  services: [
    { section: "printing", title: "Flex Banners & Hoardings", tag: "LARGE FORMAT PRINT", description: "Promotional flex artwork for business visibility, campaigns, events and outdoor display.", items: ["Flex banner design", "Hoarding artwork", "Large-format layout adaptation", "Print-ready file preparation"], image: "/images/homepage/expertise-1.jpg", enabled: true },
    { section: "signage", title: "Shop Boards & Outdoor Signage", tag: "BUSINESS SIGNAGE", description: "Brand-led visual designs for shop fronts, business boards and outdoor signage.", items: ["Shop board design", "Outdoor signage artwork", "Brand and contact information layout", "Size-specific design adaptation"], image: "/images/homepage/expertise-3.jpg", enabled: true },
    { section: "printing", title: "Wedding & Event Backdrops", tag: "EVENT PRINT", description: "Custom visual backdrops and promotional display artwork for celebrations and events.", items: ["Wedding backdrop designs", "Event stage backgrounds", "Welcome and photo-zone artwork", "Custom-size print layouts"], image: "/images/homepage/expertise-6.jpg", enabled: true },
    { section: "printing", title: "Menus & Price Lists", tag: "HOSPITALITY PRINT", description: "Readable, brand-consistent menus and price lists for restaurants, cafes and hospitality businesses.", items: ["Restaurant and cafe menus", "Food and beverage price lists", "Multi-page menu layouts", "Print-ready artwork"], image: "/images/homepage/expertise-2.jpg", enabled: true },
    { section: "printing", title: "Brochures, Flyers & Catalogues", tag: "BUSINESS COLLATERAL", description: "Structured print material that presents your business, products and services clearly.", items: ["Business brochures", "Promotional flyers and leaflets", "Product and service catalogues", "Corporate information layouts"], image: "/images/homepage/expertise-4.jpg", enabled: true },
    { section: "printing", title: "CMYK Print-Ready Artwork", tag: "PRE-PRESS DESIGN", description: "Carefully prepared artwork for physical print, with attention to colour mode, dimensions and production setup.", items: ["CMYK artwork preparation", "Correct size and aspect ratio", "Bleed and safe-area setup where required", "High-resolution export"], image: "/images/homepage/expertise-5.jpg", enabled: true }
  ] as PrintingSignageService[],
  processEyebrow: "A SIMPLE PROCESS",
  processTitle: "From brief to finished artwork.",
  processDescription: "Good print work starts with a clear brief and careful review before final output.",
  process: ["Share your size, content and purpose", "Confirm the visual direction", "Review and approve the design", "Receive production-ready artwork"],
  galleryEyebrow: "WORK & INSPIRATION",
  galleryTitle: "Selected print & signage work",
  galleryDescription: "A visual collection of Anaira's print design, promotional artwork and signage projects.",
  gallery: [] as { id: string; title: string; caption: string; image: string; alt: string; enabled: boolean }[],
  ctaEyebrow: "LET’S MAKE IT VISIBLE",
  ctaTitle: "Planning a print or signage project?",
  ctaDescription: "Share your size, artwork, reference photo or idea. Anaira will help you plan the right design direction.",
  ctaButton: "Discuss your project",
  whatsapp: "919736580084",
  call: "+91 97365 80084",
  serviceArea: "Kullu, Himachal Pradesh · Enquiries welcome from across India",
  backgroundColor: "#f4f0e6",
  accentColor: "#c9a45c",
  textColor: "#173b2d",
  pageEnabled: true,
  showIntroSection: true,
  showPrintSection: true,
  showSignageSection: true,
  showProcessSection: true,
  showGallerySection: true,
  showCtaSection: true
};
