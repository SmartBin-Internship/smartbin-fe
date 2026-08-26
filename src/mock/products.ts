import smartbin1 from "../assets/images/smartbin1.jpg";
import smartbin2 from "../assets/images/smartbin2.jpg";
import smartbin3 from "../assets/images/smartbin3.jpg";
import review1 from "../assets/images/review1.jpg";
import review2 from "../assets/images/review2.jpg";
import review3 from "../assets/images/review3.jpg";

export type Product = {
  id: string;
  name: string;
  category: "Smart Bins" | "Waste Analytics" | "Collections" | "Sensors";
  tagline: string;
  description: string;
  price: string;
  badge: string;
  releaseDate: string;
  images: string[];
  benefits: string[];
  features: string[];
  specifications: Record<string, string>;
  applications: string[];
};

const baseProducts: Product[] = [
  {
    id: "smartbin-pro",
    name: "SmartBin Pro",
    category: "Smart Bins",
    tagline: "AI-guided waste collection for modern cities",
    description:
      "An intelligent sensor-enabled bin that optimizes pickup routes, reduces overflow, and improves public cleanliness.",
    price: "$4,200",
    badge: "Most Popular",
    releaseDate: "2026-05-18",
    images: [smartbin1, smartbin2, smartbin3, review1],
    benefits: [
      "Reduce overflow incidents with predictive fill monitoring.",
      "Decrease collection frequency through smart route planning.",
      "Enable remote maintenance alerts to keep uptime high.",
    ],
    features: [
      "Fill-level monitoring",
      "Solar-powered operation",
      "Remote diagnostics",
      "Mobile alert delivery",
    ],
    specifications: {
      Connectivity: "4G / LoRaWAN / NB-IoT",
      Power: "Solar + battery backup",
      Dimensions: "120 x 75 x 210 cm",
      Weight: "145 kg",
      Material: "Reinforced polymer shell",
    },
    applications: [
      "Smart city public waste collection",
      "University campus and facility management",
      "Park and recreational area waste monitoring",
    ],
  },
  {
    id: "smart-route-suite",
    name: "Smart Route Suite",
    category: "Waste Analytics",
    tagline: "Predictive analytics for collection planning",
    description:
      "Turn historical and real-time data into smarter routing decisions, helping teams reduce fuel cost and service delays.",
    price: "$2,800",
    badge: "New",
    releaseDate: "2026-06-04",
    images: [smartbin1, smartbin2, smartbin3, review2],
    benefits: [
      "Optimize routes using demand forecasting.",
      "Lower fuel costs with better collection planning.",
      "Monitor performance from a single dashboard.",
    ],
    features: [
      "Route optimization",
      "Demand forecasting",
      "Performance dashboards",
      "API integrations",
    ],
    specifications: {
      Platform: "SaaS cloud dashboard",
      Integrations: "GIS, ERP, fleet telematics",
      Users: "Unlimited seats",
      "Data retention": "24 months",
    },
    applications: [
      "Municipal fleet scheduling",
      "Private waste contractors",
      "Recycling and sustainability programs",
    ],
  },
  {
    id: "pulse-collection",
    name: "Pulse Collection",
    category: "Collections",
    tagline: "Operational control for field teams",
    description:
      "A lightweight dashboard that gives supervisors transparent visibility into collection execution and service health.",
    price: "$1,950",
    badge: "Reliable",
    releaseDate: "2026-04-26",
    images: [smartbin3, smartbin2, smartbin3, review3],
    benefits: [
      "Improve field communication with mobile updates.",
      "Track exceptions and service quality faster.",
      "Create operational consistency across teams.",
    ],
    features: [
      "Crew scheduling",
      "Live task updates",
      "Exception handling",
      "Audit trail",
    ],
    specifications: {
      Deployment: "Web + mobile app",
      "Offline mode": "Yes",
      Alerts: "SMS, email, push",
      Security: "Role-based access",
    },
    applications: [
      "Daily route execution",
      "Service exception management",
      "Inspection and compliance workflows",
    ],
  },
  {
    id: "sense-node",
    name: "Sense Node",
    category: "Sensors",
    tagline: "Ultra-low power monitoring for any environment",
    description:
      "Compact environmental sensors that track bin status, temperature, and usage patterns without heavy infrastructure.",
    price: "$980",
    badge: "Flexible",
    releaseDate: "2026-03-14",
    images: [smartbin1, smartbin2, smartbin3, review1],
    benefits: [
      "Deploy sensors quickly across many sites.",
      "Gain continuous insights into bin health.",
      "Support safety and environmental reporting.",
    ],
    features: [
      "Battery efficient",
      "Weather resistant",
      "Easy deployment",
      "Secure transmission",
    ],
    specifications: {
      "Battery life": "Up to 2 years",
      Connectivity: "LoRaWAN / NB-IoT",
      "Temperature range": "-20°C to 55°C",
      "Ingress protection": "IP67",
    },
    applications: [
      "Remote waste sensor networks",
      "Environmental monitoring in public spaces",
      "Smart infrastructure deployments",
    ],
  },
];

export const productCategories = [
  "All",
  "Smart Bins",
  "Waste Analytics",
  "Collections",
  "Sensors",
] as const;

export const products = baseProducts;

export function getProductById(id?: string) {
  return baseProducts.find((product) => product.id === id);
}

export function getRelatedProducts(id: string) {
  return baseProducts.filter((product) => product.id !== id).slice(0, 3);
}

export default baseProducts;
