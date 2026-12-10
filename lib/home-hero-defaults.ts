export type HeroServiceCard = {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  image_url: string;
  thumbnail_url?: string;
  primary_label: string;
  primary_url: string;
  secondary_label: string;
  secondary_url: string;
  enabled: boolean;
  accent: string;
  accent_secondary?: string;
  features: string[];
};

export const defaultHeroServiceCards: HeroServiceCard[] = [
  { id: "graphic-design", title: "Graphic Design", eyebrow: "CREATIVE • BRANDING • VISUAL IDENTITY", description: "Build a memorable brand with thoughtful identity design, powerful visual communication and print-ready creative.", image_url: "/images/homepage/expertise-1.jpg", primary_label: "Explore Creative", primary_url: "/creative", secondary_label: "View Projects", secondary_url: "/portfolio", enabled: true, accent: "#ffb347", accent_secondary: "#ff4fa0", features: ["Brand identity", "Campaign creatives", "Print & packaging"] },
  { id: "software-development", title: "Software Development", eyebrow: "SOFTWARE • AUTOMATION • BUSINESS", description: "Make everyday operations simpler with custom software, business automation and connected digital platforms.", image_url: "/images/homepage/expertise-4.jpg", primary_label: "Explore Software", primary_url: "/software", secondary_label: "View Products", secondary_url: "/portfolio", enabled: true, accent: "#a78bfa", accent_secondary: "#22d3ee", features: ["Custom applications", "POS & ERP systems", "Business automation"] },
  { id: "website-development", title: "Website Development", eyebrow: "WEB • EXPERIENCE • TECHNOLOGY", description: "Design, develop and deploy modern, responsive websites and digital experiences that help your business grow.", image_url: "/images/homepage/expertise-3.jpg", primary_label: "Explore Websites", primary_url: "/websites", secondary_label: "View Projects", secondary_url: "/portfolio", enabled: true, accent: "#59b8ff", accent_secondary: "#8a5cff", features: ["Responsive websites", "E-commerce", "Booking experiences"] },
  { id: "digital-marketing", title: "Digital Marketing", eyebrow: "MARKETING • PERFORMANCE • GROWTH", description: "Reach the right audience with strategic social media, creative campaigns, paid advertising and measurable growth.", image_url: "/images/homepage/expertise-2.jpg", primary_label: "Explore Marketing", primary_url: "/social-media", secondary_label: "Growth Services", secondary_url: "/digital-growth", enabled: true, accent: "#ff5c93", accent_secondary: "#ffb347", features: ["Social media", "Paid campaigns", "SEO & analytics"] },
  { id: "hospitality-solutions", title: "Hospitality Solutions", eyebrow: "HOSPITALITY • HOTEL • RESTAURANT", description: "Connect hotel, restaurant, booking and guest operations with practical hospitality technology from Anaira.", image_url: "/images/homepage/cards/hospitality-pos-card.jpg", primary_label: "Explore Hospitality", primary_url: "/software", secondary_label: "View Products", secondary_url: "/portfolio", enabled: true, accent: "#ffb347", accent_secondary: "#ff6a3d", features: ["Hotel PMS", "Restaurant POS", "Booking engine"] },
  { id: "healthcare-solutions", title: "Healthcare Solutions", eyebrow: "HEALTHCARE • CLINIC • MANAGEMENT", description: "Support healthcare teams with connected clinic workflows, patient management and reliable digital systems.", image_url: "/images/homepage/expertise-6.jpg", primary_label: "Explore Healthcare", primary_url: "/software", secondary_label: "View Projects", secondary_url: "/portfolio", enabled: true, accent: "#3ddc97", accent_secondary: "#2aa6ff", features: ["Clinic management", "Patient workflows", "Reports & billing"] }
];
