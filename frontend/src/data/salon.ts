import type { LocalizedText } from "./languages";

export type ServiceId = "classic-manicure" | "gel-manicure" | "classic-pedicure" | "nail-art";

type SalonImage = {
  src: string;
  alt: LocalizedText;
  width: number;
  height: number;
};

type SalonContent = {
  name: string;
  isPreview: boolean;
  url: string | null;
  description: LocalizedText;
  heroImage: SalonImage;
  socialImage: SalonImage;
  services: {
    id: ServiceId;
    name: LocalizedText;
    description: LocalizedText;
    price: string | null;
  }[];
  gallery: (SalonImage & { title: LocalizedText; style: LocalizedText })[];
  contact: {
    address: LocalizedText | null;
    mapUrl: string | null;
    phone: { display: string; number: string } | null;
    email: string | null;
    hours: { days: LocalizedText; time: LocalizedText }[];
  };
};

export const salon: SalonContent = {
  name: "The Nail Studio",
  isPreview: true,
  url: null,
  description: {
    en: "Explore manicure and pedicure styles, nail design inspiration, and salon details.",
    vi: "Khám phá các dịch vụ chăm sóc móng tay, móng chân, mẫu nail đẹp và thông tin về tiệm.",
  },
  heroImage: {
    src: "/images/rose-manicure.webp",
    alt: {
      en: "A glossy rose-pink manicure with a thin gold ring against folded satin",
      vi: "Bộ móng hồng bóng và chiếc nhẫn vàng mảnh trên nền vải satin gấp nếp",
    },
    width: 960,
    height: 1200,
  },
  socialImage: {
    src: "/images/social-preview.webp",
    alt: {
      en: "Rose-pink manicure against folded satin",
      vi: "Bộ móng màu hồng trên nền vải satin gấp nếp",
    },
    width: 1200,
    height: 630,
  },
  services: [
    {
      id: "classic-manicure",
      name: { en: "Classic manicure", vi: "Chăm sóc móng tay cơ bản" },
      description: {
        en: "Nail shaping, cuticle care, and your choice of polish.",
        vi: "Tạo dáng móng, chăm sóc da quanh móng và sơn màu theo sở thích.",
      },
      price: null,
    },
    {
      id: "gel-manicure",
      name: { en: "Gel manicure", vi: "Sơn gel móng tay" },
      description: {
        en: "Nail preparation and a glossy gel color.",
        vi: "Chuẩn bị bề mặt móng và sơn gel màu bóng đẹp.",
      },
      price: null,
    },
    {
      id: "classic-pedicure",
      name: { en: "Classic pedicure", vi: "Chăm sóc móng chân cơ bản" },
      description: {
        en: "A foot soak, nail and cuticle care, and polish.",
        vi: "Ngâm chân, chăm sóc móng và da quanh móng, sau đó sơn màu.",
      },
      price: null,
    },
    {
      id: "nail-art",
      name: { en: "Nail art", vi: "Trang trí móng nghệ thuật" },
      description: {
        en: "From a fine French tip to a custom accent.",
        vi: "Từ đầu móng kiểu Pháp tinh tế đến điểm nhấn theo yêu cầu.",
      },
      price: null,
    },
  ],
  gallery: [
    {
      src: "/images/sheers.webp",
      alt: {
        en: "Sheer blush-pink oval nails resting on pink satin",
        vi: "Móng hình bầu dục màu hồng trong nhẹ trên nền vải satin hồng",
      },
      width: 512,
      height: 640,
      title: { en: "Sheer blush", vi: "Hồng trong trẻo" },
      style: { en: "Translucent pink", vi: "Hồng trong nhẹ" },
    },
    {
      src: "/images/burgundy.webp",
      alt: {
        en: "Short rounded burgundy nails against dark plum satin",
        vi: "Móng ngắn bo tròn màu đỏ rượu vang trên nền satin tím mận",
      },
      width: 512,
      height: 640,
      title: { en: "Black cherry", vi: "Anh đào đậm" },
      style: { en: "Deep burgundy", vi: "Đỏ rượu vang đậm" },
    },
    {
      src: "/images/french.webp",
      alt: {
        en: "Almond-shaped nude nails with thin cream French tips",
        vi: "Móng dáng hạnh nhân màu nude với viền đầu móng trắng kem mảnh",
      },
      width: 512,
      height: 640,
      title: { en: "Fine French", vi: "Kiểu Pháp thanh lịch" },
      style: { en: "Micro French tips", vi: "Viền đầu móng kiểu Pháp mảnh" },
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
