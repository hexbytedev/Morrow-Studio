// One place for the query keys, so two screens that ask the same share one answer.

type Id = number | string;

export const qk = {
  cities: () => ["cities"] as const,
  categories: () => ["categories"] as const,
  catalog: () => ["catalog"] as const,
  cityServices: (cityId: string) => ["city", cityId, "services"] as const,
  cityShops: (cityId: string, service: string, sort: string) =>
    ["city", cityId, "shops", service, sort] as const,
  cityOffers: (cityId: string) => ["city", cityId, "offers"] as const,
  shop: (shopId: Id) => ["shop", String(shopId)] as const,
  slots: (shopId: Id, offers: number[], date: string, days: number, staff?: number) =>
    ["shop", String(shopId), "slots", offers.join(","), date, days, staff ?? "any"] as const,

  me: () => ["me"] as const,
  myShop: () => ["me", "shop"] as const,
  myBookings: () => ["me", "bookings"] as const,
  myBooking: (id: Id) => ["me", "bookings", String(id)] as const,

  offers: (shopId: Id) => ["workspace", String(shopId), "offers"] as const,
  staff: (shopId: Id) => ["workspace", String(shopId), "staff"] as const,
  invites: (shopId: Id) => ["workspace", String(shopId), "invites"] as const,
  bookings: (shopId: Id, date: string, days: number) =>
    ["workspace", String(shopId), "bookings", date, days] as const,
  blocked: (shopId: Id) => ["workspace", String(shopId), "blocked"] as const,
  clients: (shopId: Id, q: string) => ["workspace", String(shopId), "clients", q] as const,
  shopSlots: (shopId: Id, offers: number[], date: string, days: number, staff?: number) =>
    ["workspace", String(shopId), "slots", offers.join(","), date, days, staff ?? "any"] as const,

  staffVisits: () => ["staff-visits"] as const,
  invite: (token: string) => ["invite", token] as const,

  platformShops: (city?: string, q?: string) => ["platform", "shops", city ?? "", q ?? ""] as const,
  platformAudit: (shopId?: Id) => ["platform", "audit", shopId ?? "all"] as const,
};
