import { apiFetch, query } from "./client";
import { queryClient } from "./query-client";
import type {
  AuditEvent,
  BlockedRequest,
  BlockedView,
  BookingRequest,
  Client,
  ClientBookingRequest,
  Invite,
  StaffInvite,
  StaffVisit,
  CatalogService,
  ChecksRequest,
  City,
  CustomerBooking,
  DayHours,
  DaySlots,
  DocumentKind,
  MyBookings,
  NotificationsRequest,
  Offer,
  OfferRequest,
  PoliciesRequest,
  ProfileRequest,
  RulesRequest,
  ShopApplication,
  ShopBooking,
  ShopCard,
  ShopMove,
  ShopPage,
  ShopProfileRequest,
  ShopSort,
  ShopView,
  StaffRequest,
  StaffView,
  TeamMember,
  User,
} from "./types";

// The backend wraps lists in objects ({"cities": [...]}); these unwrap them.

const get = <T>(path: string, authed = false) => apiFetch<T>(path, { authed });

/** A change on the server: whatever is on screen may be stale afterwards. */
const send = async <T>(method: string, path: string, data?: unknown) => {
  const result = await apiFetch<T>(path, { method, data, authed: true });
  void queryClient.invalidateQueries();
  return result;
};

const catalog = {
  cities: () => get<{ cities: City[] }>("/cities").then((r) => r.cities),
  categories: () =>
    get<{ categories: string[] }>("/categories").then((r) => r.categories),
  /** The shared service catalog. */
  catalog: () =>
    get<{ services: CatalogService[] }>("/catalog").then((r) => r.services),
};

const discovery = {
  /** Catalog services offered by live shops in the city. */
  cityServices: (cityId: string) =>
    get<{ services: CatalogService[] }>(
      `/cities/${encodeURIComponent(cityId)}/services`
    ).then((r) => r.services),
  /** The backend currently requires `service` (400 without it). */
  cityShops: (
    cityId: string,
    opts: { service?: string; sort?: ShopSort | string } = {}
  ) =>
    get<{ shops: ShopCard[] }>(
      `/cities/${encodeURIComponent(cityId)}/shops${query(opts)}`
    ).then((r) => r.shops),
  cityOffers: (cityId: string) =>
    get<{ offers: ShopCard[] }>(
      `/cities/${encodeURIComponent(cityId)}/offers`
    ).then((r) => r.offers),
  shop: (shopId: number | string) => get<ShopPage>(`/shops/${shopId}`),
  /** Staff who can do all the given offers (all staff if none). */
  team: (shopId: number | string, offerIds?: number[]) =>
    get<{ team: TeamMember[] }>(
      `/shops/${shopId}/team${query({ offers: offerIds })}`
    ).then((r) => r.team),
  slots: (
    shopId: number | string,
    opts: { offers: number[]; date?: string; days?: number; staff?: number }
  ) => get<DaySlots>(`/shops/${shopId}/slots${query(opts)}`),
};

const me = {
  get: () => get<User>("/me", true),
  updateProfile: (b: ProfileRequest) => send<User>("PUT", "/me/profile", b),
  updateNotifications: (b: NotificationsRequest) =>
    send<User>("PUT", "/me/notifications", b),
  /** The user's newest shop or application; 404 ApiError if none. */
  shop: () => get<ShopView>("/me/shop", true),
  applyShop: (b: ShopApplication) => send<ShopView>("POST", "/me/shop", b),
  uploadDocument: (kind: "registration" | "id", file: File) => {
    const form = new FormData();
    form.append("file", file);
    return send<ShopView>("PUT", `/me/shop/documents/${kind}`, form);
  },
  bookings: () => get<MyBookings>("/me/bookings", true),
  booking: (id: number | string) =>
    get<CustomerBooking>(`/me/bookings/${id}`, true),
  /** 201 new, 200 when clientToken repeats an earlier booking. */
  book: (b: BookingRequest) => send<CustomerBooking>("POST", "/me/bookings", b),
  cancelBooking: (id: number | string) =>
    send<CustomerBooking>("POST", `/me/bookings/${id}/cancel`),
};

/** Shop-owner workspace for one shop. */
const workspace = (shopId: number | string) => {
  const base = `/shops/${shopId}`;
  return {
    updateProfile: (b: ShopProfileRequest) =>
      send<ShopView>("PUT", `${base}/profile`, b),
    updatePolicies: (b: PoliciesRequest) =>
      send<ShopView>("PUT", `${base}/policies`, b),
    updateRules: (b: RulesRequest) =>
      send<ShopView>("PUT", `${base}/booking-rules`, b),

    offers: () =>
      get<{ offers: Offer[] }>(`${base}/offers`, true).then((r) => r.offers),
    addOffer: (b: OfferRequest) => send<Offer>("POST", `${base}/offers`, b),
    updateOffer: (offerId: number, b: OfferRequest) =>
      send<Offer>("PUT", `${base}/offers/${offerId}`, b),
    setOfferActive: (offerId: number, active: boolean) =>
      send<Offer>("PUT", `${base}/offers/${offerId}/active`, { active }),

    staff: () =>
      get<{ staff: StaffView[] }>(`${base}/staff`, true).then((r) => r.staff),
    /** Include days/starts/ends for the first hours. */
    addStaff: (b: StaffRequest) => send<StaffView>("POST", `${base}/staff`, b),
    updateStaff: (staffId: number, b: StaffRequest) =>
      send<StaffView>("PUT", `${base}/staff/${staffId}`, {
        name: b.name,
        jobTitle: b.jobTitle,
        skills: b.skills,
      }),
    setStaffActive: (staffId: number, active: boolean) =>
      send<StaffView>("PUT", `${base}/staff/${staffId}/active`, { active }),
    setStaffHours: (staffId: number, hours: DayHours[]) =>
      send<StaffView>("PUT", `${base}/staff/${staffId}/hours`, { hours }),

    bookings: (opts: { date?: string; days?: number; staff?: number } = {}) =>
      get<{ bookings: ShopBooking[] }>(
        `${base}/bookings${query(opts)}`,
        true
      ).then((r) => r.bookings),
    /** Free times the shop itself can book: the online rules don't apply. */
    slots: (opts: { offers: number[]; date: string; days?: number; staff?: number }) =>
      get<DaySlots>(`${base}/bookings/slots${query(opts)}`, true),
    /** Book for somebody who phoned in or walked in. */
    book: (b: ClientBookingRequest) => send<ShopBooking>("POST", `${base}/bookings`, b),
    clients: (q?: string) =>
      get<{ clients: Client[] }>(`${base}/clients${query({ q })}`, true).then((r) => r.clients),

    invites: () =>
      get<{ invites: StaffInvite[] }>(`${base}/invites`, true).then((r) => r.invites),
    /** E-mails a sign-up link; sending again replaces the old link. */
    invite: (staffId: number, email: string) =>
      send<StaffInvite>("POST", `${base}/staff/${staffId}/invite`, { email }),
    revokeInvite: (staffId: number) =>
      send<{ message: string }>("DELETE", `${base}/staff/${staffId}/invite`),

    /** `from` is the status the screen shows; 409 if it has moved on. */
    advanceBooking: (id: number, from: string) =>
      send<ShopBooking>("POST", `${base}/bookings/${id}/advance`, { from }),
    cancelBooking: (id: number) =>
      send<ShopBooking>("POST", `${base}/bookings/${id}/cancel`),
    noShow: (id: number) =>
      send<ShopBooking>("POST", `${base}/bookings/${id}/no-show`),

    blockedTimes: () =>
      get<{ blockedTimes: BlockedView[] }>(
        `${base}/blocked-times`,
        true
      ).then((r) => r.blockedTimes),
    block: (b: BlockedRequest) =>
      send<BlockedView>("POST", `${base}/blocked-times`, b),
    unblock: (blockedId: number) =>
      send<{ message: string }>("DELETE", `${base}/blocked-times/${blockedId}`),
  };
};

const platform = {
  shops: (opts: { city?: string; status?: string; q?: string } = {}) =>
    get<{ shops: ShopView[] }>(`/platform/shops${query(opts)}`, true).then(
      (r) => r.shops
    ),
  setChecks: (shopId: number, b: ChecksRequest) =>
    send<ShopView>("PUT", `/platform/shops/${shopId}/checks`, b),
  reject: (shopId: number, reason: string) =>
    send<ShopView>("POST", `/platform/shops/${shopId}/reject`, { reason }),
  /** messages: document kind → what the owner must fix. */
  requestDocuments: (shopId: number, messages: Record<string, string>) =>
    send<ShopView>("POST", `/platform/shops/${shopId}/request-documents`, {
      messages,
    }),
  /** Audited on the backend. */
  downloadDocument: (shopId: number, kind: DocumentKind | string) =>
    apiFetch<Blob>(`/platform/shops/${shopId}/documents/${kind}`, {
      authed: true,
      responseType: "blob",
    }),
  /** The full IBAN. Audited on the backend. */
  iban: (shopId: number) =>
    get<{ iban: string }>(`/platform/shops/${shopId}/iban`, true).then(
      (r) => r.iban
    ),
  audit: (shopId?: number) =>
    get<{ events: AuditEvent[] }>(
      `/platform/audit${query({ shop: shopId })}`,
      true
    ).then((r) => r.events),
  move: (shopId: number, action: ShopMove) =>
    send<ShopView>("POST", `/platform/shops/${shopId}/${action}`),
};

const invites = {
  /** Public: what is behind the link in the e-mail. */
  lookup: (token: string) =>
    apiFetch<Invite>("/invites/lookup", { method: "POST", data: { token } }),
  accept: (token: string) =>
    send<User>("POST", "/invites/accept", { token, termsAccepted: true }),
};

/** A staff member's own visits (today and the next 7 days). */
const staffSelf = {
  visits: () => get<{ visits: StaffVisit[] }>("/staff/visits", true).then((r) => r.visits),
  advance: (id: number, from: string) =>
    send<StaffVisit>("POST", `/staff/visits/${id}/advance`, { from }),
};

export const api = {
  invites,
  staffSelf,
  catalog,
  discovery,
  me,
  workspace,
  platform,
};
