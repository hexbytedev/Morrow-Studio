// Types for the Go backend (salon-backend). Response types are named exactly
// like their Go structs; fields follow the json tags. Times (time.Time) are
// ISO-8601 strings in UTC. Money is integer cents, incl. VAT.

// ---------- Shared unions ----------

export type CityStatus = "live" | "coming_soon";
export type Category = "Hair" | "Nails" | "Skin" | "Massage" | "Brows";
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type UserRole = "customer" | "shop_owner" | "staff" | "platform";
export type ShopStatus =
  | "pending"
  | "action_needed"
  | "approved"
  | "live"
  | "suspended"
  | "rejected";
export type LegalForm = "einzel" | "gbr" | "ug" | "gmbh";
export type DocumentKind = "registration" | "id";
export type BookingStatus =
  | "confirmed"
  | "checked-in"
  | "in-service"
  | "completed"
  | "cancelled"
  | "no-show";
export type ShopSort = "recommended" | "earliest" | "price";
export type ShopMove = "approve" | "go-live" | "suspend" | "reactivate";
export type AuditAction = "download_document" | "view_iban";

/** Validation failure body: 400 {"message":"invalid input","fields":{...}}. */
export interface FieldErrorsBody {
  message: string;
  fields?: Record<string, string>;
}

// ---------- Catalog (model.City, model.CatalogService) ----------

export interface City {
  id: string;
  name: string;
  state: string;
  status: CityStatus | string;
}

export interface CatalogService {
  id: string;
  name: string;
  category: Category | string;
  durationMinutes: number;
  suggestedPriceCents: number;
  currency: string;
  description: string;
  image: string;
  popular: boolean;
}

// ---------- User (model.User) ----------

export interface Notifications {
  reminders: boolean;
  receipts: boolean;
  news: boolean;
}

export interface User {
  id: number;
  role: UserRole | string;
  status: "active" | "suspended" | string;
  name: string;
  mobile: string;
  homeCityId: string | null;
  notifications: Notifications;
  createdAt: string;
  updatedAt: string;
}

// ---------- Shop (model.Shop, service.ShopView) ----------

export interface Checks {
  registration: boolean;
  iban: boolean;
  vat: boolean;
  menu: boolean;
}

export interface Shop {
  id: number;
  ownerId: number;
  reference: string;
  status: ShopStatus | string;
  name: string;
  website: string;
  legalForm: LegalForm | string;
  vatId: string;
  taxNumber: string;
  street: string;
  postcode: string;
  cityId: string;
  district: string;
  timeZone: string;
  tagline: string;
  phone: string;
  email: string;
  minNoticeMinutes: number;
  onlineBookings: boolean;
  slotMinutes: number;
  bufferMinutes: number;
  horizonDays: number;
  sameDayBookings: boolean;
  opens: string;
  closes: string;
  accountHolder: string;
  sepaAcceptedAt: string;
  termsAcceptedAt: string;
  decidedAt: string | null;
  rejectionReason: string;
  checks: Checks;
  createdAt: string;
  updatedAt: string;
}

export interface OwnerView {
  id: number;
  name: string;
  mobile: string;
}

export interface DocumentView {
  kind: DocumentKind | string;
  uploaded: boolean;
  uploadedAt: string | null;
  needsUpdate: boolean;
  message: string;
  deletedAt: string | null;
}

/** model.Shop plus lists, the masked IBAN, owner and documents. */
export interface ShopView extends Shop {
  categories: string[];
  days: string[];
  /** Masked. Use api.platform.iban() for the full one. */
  iban: string;
  owner: OwnerView;
  documents: DocumentView[];
}

// ---------- Offers (model.Offer) ----------

export interface Offer {
  id: number;
  shopId: number;
  catalogServiceId: string;
  name: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  description: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------- Staff ----------

export interface TeamMember {
  id: number;
  name: string;
  jobTitle: string;
  skills: string[];
  color: string;
}

export interface DayHours {
  day: DayKey | string;
  starts: string;
  ends: string;
  /** Both break fields or neither. */
  breakStarts?: string;
  breakEnds?: string;
}

export interface StaffView extends TeamMember {
  active: boolean;
  /** They accepted an invitation and sign in with their own account. */
  hasLogin: boolean;
  hours: DayHours[];
}

// ---------- Discovery ----------

export interface FreeTime {
  date: string;
  start: string;
  startsAt: string;
}

export interface ShopAddress {
  id: number;
  name: string;
  street: string;
  postcode: string;
  district: string;
  cityId: string;
  city: string;
}

export interface MenuItem {
  id: number;
  catalogServiceId: string;
  category: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  image: string;
}

export interface ShopCard extends ShopAddress {
  tagline: string;
  offer: MenuItem;
  /** null: nothing free, or no online bookings. */
  nextFree: FreeTime | null;
}

export interface OpeningHours {
  day: DayKey | string;
  opens: string;
  closes: string;
}

export interface ShopPage extends ShopAddress {
  tagline: string;
  phone: string;
  email: string;
  website: string;
  timeZone: string;
  onlineBookings: boolean;
  sameDayBookings: boolean;
  horizonDays: number;
  /** Open days only, Monday first. */
  hours: OpeningHours[];
  menu: MenuItem[];
  team: TeamMember[];
}

// ---------- Availability ----------

export interface Slot {
  /** Shop-local time, "09:15". */
  start: string;
  /** Same moment, UTC ISO. */
  startsAt: string;
  staffId: number;
  /** Shop-local date. */
  date: string;
}

export interface DaySlots {
  date: string;
  timeZone: string;
  durationMinutes: number;
  slots: Slot[];
}

export interface BlockedView {
  id: number;
  staffId: number | null;
  date: string;
  starts: string;
  ends: string;
  label: string;
}

// ---------- Bookings ----------

export interface BookingStaff {
  id: number;
  name: string;
}

export interface BookingItemView {
  offerId: number;
  name: string;
  priceCents: number;
  durationMinutes: number;
}

export interface BookingView {
  id: number;
  status: BookingStatus | string;
  source: string;
  date: string;
  start: string;
  end: string;
  timeZone: string;
  startsAt: string;
  endsAt: string;
  staff: BookingStaff;
  items: BookingItemView[];
  totalCents: number;
  currency: string;
  note: string;
  createdAt: string;
  /** "customer" | "shop" | "" (not cancelled). */
  cancelledBy: string;
  closedAt: string | null;
}

export interface BookingShop {
  id: number;
  name: string;
  street: string;
  postcode: string;
  city: string;
  district: string;
  phone: string;
}

export interface CustomerBooking extends BookingView {
  shop: BookingShop;
}

/** Who comes: `id` for an online booking, `clientId` for the shop's own client. */
export interface BookingCustomer {
  id: number | null;
  clientId: number | null;
  name: string;
  mobile: string;
}

export interface ShopBooking extends BookingView {
  customer: BookingCustomer;
}

// ---------- Clients ----------

export interface Client {
  id: number;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
}

// ---------- Staff invitations and staff visits ----------

export interface StaffInvite {
  staffId: number;
  staffName: string;
  email: string;
  sentAt: string;
  expiresAt: string;
}

export interface Invite {
  status: "open" | "expired" | "revoked" | "accepted" | "on_hold";
  shopName: string;
  staffName: string;
  jobTitle: string;
  email: string;
  expiresAt: string;
}

export interface StaffVisit {
  id: number;
  status: BookingStatus | string;
  date: string;
  start: string;
  end: string;
  timeZone: string;
  startsAt: string;
  endsAt: string;
  client: { name: string };
  items: { name: string; durationMinutes: number }[];
  note: string;
}

export interface MyBookings {
  upcoming: CustomerBooking[];
  past: CustomerBooking[];
}

// ---------- Audit (model.AuditEvent) ----------

export interface AuditEvent {
  id: number;
  actorId: number;
  action: AuditAction | string;
  shopId: number;
  detail: string;
  createdAt: string;
}

// ---------- Request bodies ----------

export interface ShopApplication {
  ownerName: string;
  ownerMobile: string;
  name: string;
  categories: string[];
  website: string;
  legalForm: LegalForm | string;
  vatId: string;
  taxNumber: string;
  street: string;
  postcode: string;
  cityId: string;
  district: string;
  days: string[];
  opens: string;
  closes: string;
  iban: string;
  accountHolder: string;
  sepaAccepted: boolean;
  termsAccepted: boolean;
  authorityConfirmed: boolean;
}

export interface ProfileRequest {
  name: string;
  mobile: string;
  homeCityId: string;
}

export interface NotificationsRequest {
  reminders: boolean;
  receipts: boolean;
  news: boolean;
}

export interface ShopProfileRequest {
  name: string;
  tagline: string;
  street: string;
  postcode: string;
  cityId: string;
  district: string;
  phone: string;
  email: string;
  website: string;
}

export interface PoliciesRequest {
  minNoticeMinutes: number;
  onlineBookings: boolean;
}

export interface RulesRequest {
  slotMinutes: number;
  bufferMinutes: number;
  horizonDays: number;
  sameDayBookings: boolean;
}

export interface OfferRequest {
  catalogServiceId: string;
  name: string;
  priceCents: number;
  durationMinutes: number;
  description: string;
}

/** POST staff takes name/jobTitle/skills plus first hours (days/starts/ends); PUT takes only the first three. */
export interface StaffRequest {
  name: string;
  jobTitle: string;
  skills: string[];
  days?: string[];
  starts?: string;
  ends?: string;
}

export interface HoursRequest {
  hours: DayHours[];
}

export interface BookingRequest {
  shopId: number;
  offerIds: number[];
  staffId?: number | null;
  /** UTC ISO, e.g. a Slot's startsAt. */
  startsAt: string;
  note?: string;
  /** Idempotency key; a repeat returns the same booking. */
  clientToken: string;
}

/** A booking made by the shop: `clientId` or `newClient`. */
export interface ClientBookingRequest {
  clientId?: number;
  newClient?: { name: string; phone?: string; email?: string };
  offerIds: number[];
  staffId?: number | null;
  startsAt: string;
  note?: string;
  clientToken: string;
}

export interface BlockedRequest {
  staffId?: number | null;
  date: string;
  starts: string;
  ends: string;
  label: string;
}

export interface ChecksRequest {
  registration: boolean;
  iban: boolean;
  vat: boolean;
  menu: boolean;
}
