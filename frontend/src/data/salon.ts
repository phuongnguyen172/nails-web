type SalonImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

type SalonContent = {
  name: string;
  language: string;
  isPreview: boolean;
  url: string | null;
  description: string;
  heroImage: SalonImage;
  socialImage: SalonImage;
  services: { name: string; description: string; price: string | null }[];
  gallery: (SalonImage & { title: string; style: string })[];
  contact: {
    address: string | null;
    mapUrl: string | null;
    phone: { display: string; number: string } | null;
    email: string | null;
    hours: { days: string; time: string }[];
  };
};

export const salon: SalonContent = {
  name: "The Nail Studio",
  language: "en",
  isPreview: true,
  url: null,
  description: "Explore manicure and pedicure styles, nail design inspiration, and salon details.",
  heroImage: {
    src: "/images/rose-manicure.webp",
    alt: "A glossy rose-pink manicure with a thin gold ring against folded satin",
    width: 960,
    height: 1200,
  },
  socialImage: {
    src: "/images/social-preview.webp",
    alt: "Rose-pink manicure against folded satin",
    width: 1200,
    height: 630,
  },
  services: [
    {
      name: "Classic manicure",
      description: "Nail shaping, cuticle care, and your choice of polish.",
      price: null,
    },
    {
      name: "Gel manicure",
      description: "Nail preparation and a glossy gel color.",
      price: null,
    },
    {
      name: "Classic pedicure",
      description: "A foot soak, nail and cuticle care, and polish.",
      price: null,
    },
    {
      name: "Nail art",
      description: "From a fine French tip to a custom accent.",
      price: null,
    },
  ],
  gallery: [
    {
      src: "/images/sheers.webp",
      alt: "Sheer blush-pink oval nails resting on pink satin",
      width: 512,
      height: 640,
      title: "Sheer blush",
      style: "Translucent pink",
    },
    {
      src: "/images/burgundy.webp",
      alt: "Short rounded burgundy nails against dark plum satin",
      width: 512,
      height: 640,
      title: "Black cherry",
      style: "Deep burgundy",
    },
    {
      src: "/images/french.webp",
      alt: "Almond-shaped nude nails with thin cream French tips",
      width: 512,
      height: 640,
      title: "Fine French",
      style: "Micro French tips",
    },
  ],
  contact: {
    address: null,
    mapUrl: null,
    phone: null,
    email: null,
    hours: [],
  },
};
