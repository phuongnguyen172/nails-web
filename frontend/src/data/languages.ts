export const languages = ["en", "vi"] as const;

export type Language = (typeof languages)[number];
export type LocalizedText = Record<Language, string>;

export const languagePaths: LocalizedText = {
  en: "/",
  vi: "/vi/",
};

export const authPaths: LocalizedText = { en: "/auth/", vi: "/vi/auth/" };
export const adminPaths: LocalizedText = { en: "/admin/", vi: "/vi/admin/" };
export const bookingPaths: LocalizedText = { en: "/booking/", vi: "/vi/booking/" };

export const languageNames: LocalizedText = {
  en: "English",
  vi: "Tiếng Việt",
};

export const copy = {
  metadataTitle: {
    en: "Manicures, Pedicures & Nail Art",
    vi: "Chăm sóc móng tay, móng chân và nghệ thuật nail",
  },
  skip: { en: "Skip to content", vi: "Chuyển đến nội dung chính" },
  navigation: { en: "Main navigation", vi: "Điều hướng chính" },
  language: { en: "Language", vi: "Ngôn ngữ" },
  navServices: { en: "Services", vi: "Dịch vụ" },
  navGallery: { en: "Gallery", vi: "Bộ sưu tập" },
  navVisit: { en: "Visit", vi: "Liên hệ" },
  navAccount: { en: "Account", vi: "Tài khoản" },
  bookingPreview: { en: "Booking preview", vi: "Xem thử đặt lịch" },
  preview: { en: "Nail salon website preview", vi: "Bản xem trước website tiệm nail" },
  categories: { en: "Manicures · Pedicures · Nail art", vi: "Móng tay · Móng chân · Nail art" },
  headline: { en: "A little polish", vi: "Đôi\u00a0chút\u00a0sắc\u00a0màu" },
  headlineEmphasis: { en: "A lot of you", vi: "Đậm chất riêng" },
  introduction: {
    en: "A nail studio for the colors you always come back to and the designs you’ve been meaning to try.",
    vi: "Một không gian làm móng dành cho những sắc màu bạn yêu thích và những mẫu nail bạn muốn thử.",
  },
  exploreServices: { en: "Explore services", vi: "Khám phá dịch vụ" },
  viewGallery: { en: "View gallery", vi: "Xem bộ sưu tập" },
  illustrativeImage: { en: "Illustrative image", vi: "Ảnh minh họa" },
  menuLabel: { en: "The menu", vi: "Danh mục dịch vụ" },
  servicesHeading: { en: "Services & pricing", vi: "Dịch vụ & bảng\u00a0giá" },
  servicesPreview: {
    en: "Sample service menu. Offerings and prices are pending confirmation.",
    vi: "Danh mục dịch vụ minh họa. Dịch vụ và giá đang chờ xác nhận.",
  },
  servicesDescription: {
    en: "Find the right treatment for your hands and feet.",
    vi: "Tìm dịch vụ chăm sóc phù hợp cho tay và chân của bạn.",
  },
  pricePending: { en: "Price pending", vi: "Giá chờ cập nhật" },
  galleryLabel: { en: "The gallery", vi: "Bộ sưu tập" },
  galleryHeading: { en: "Nail inspiration", vi: "Cảm hứng nail" },
  galleryPreview: {
    en: "Generated sample images for design inspiration. Actual salon photos are pending.",
    vi: "Ảnh minh họa được tạo bằng AI để tham khảo mẫu nail. Ảnh thực tế của tiệm đang chờ cập nhật.",
  },
  contactLabel: { en: "Contact & location", vi: "Liên hệ & địa chỉ" },
  visitHeading: { en: "Plan your visit", vi: "Lên kế hoạch ghé tiệm" },
  visitPreview: {
    en: "Studio information is pending confirmation.",
    vi: "Thông tin tiệm đang chờ xác nhận.",
  },
  location: { en: "Location", vi: "Địa chỉ" },
  addressPending: { en: "Address pending.", vi: "Địa chỉ đang chờ cập nhật." },
  directions: { en: "Get directions", vi: "Xem chỉ đường" },
  mapPending: { en: "Map link pending.", vi: "Liên kết bản đồ đang chờ cập nhật." },
  openingHours: { en: "Opening hours", vi: "Giờ mở cửa" },
  hoursPending: { en: "Opening hours pending.", vi: "Giờ mở cửa đang chờ cập nhật." },
  getInTouch: { en: "Get in touch", vi: "Liên hệ" },
  phonePending: { en: "Phone number pending.", vi: "Số điện thoại đang chờ cập nhật." },
  emailPending: { en: "Email address pending.", vi: "Email đang chờ cập nhật." },
  namePlaceholder: { en: "Placeholder salon name", vi: "Tên tiệm minh họa" },
  backToTop: { en: "Back to top", vi: "Về đầu trang" },
} satisfies Record<string, LocalizedText>;
