export type Role = "seeker_flat" | "seeker_flatmate" | "seeker_both" | "room_host" | "owner";
export type Occupation = "student" | "professional" | "other";

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  occupation: Occupation;
  gender: string | null;
  flatmate_gender_pref: string | null;
  budget_min: number | null;
  budget_max: number | null;
  preferred_sectors: string[];
  move_in_month: string | null; // ISO date, first of month
  phone_e164: string | null;
  phone_verified: boolean;
  bio: string | null;
  consent_at: string; // ISO timestamp (DPDP consent)
}

/** Fields the UI supplies; id is taken from the signed-in user. */
export type ProfileInput = Omit<Profile, "id" | "phone_verified"> &
  Partial<Pick<Profile, "phone_verified">>;

/** { [questionId]: optionId } */
export type Answers = Record<string, string>;

export interface AppUser {
  id: string;
  email: string | null;
  name: string | null;
  isDemo: boolean;
}

// ---------- Builds 2 + 3: listings, matching, chat ----------
export type ListingKind = "room_in_flat" | "whole_flat";
export type GenderPref = "women" | "men" | "any";

/** Mirrors the `listings` table. No contact details are ever stored here. */
export interface Listing {
  id: string;
  host_profile_id: string | null;
  kind: ListingKind;
  sector: string;
  locality: string;
  title: string;
  description: string;
  rent: number;
  deposit_months: number;
  maintenance: number;
  maintenance_payer: "tenant" | "owner" | "included";
  electricity_rule: "meter" | "per_unit" | "included";
  electricity_rate: number | null;
  electricity_estimate: number;
  water: string;
  internet: string;
  cook_maid: string;
  lock_in_months: number;
  notice_days: number;
  room_size_sqft: number;
  furnishing: "unfurnished" | "semi" | "full";
  gender_pref: GenderPref;
  available_from: string; // ISO date
  photos: string[];
  brokerage: 0;
  verified_at: string | null;
  verified_by: string | null;
  verification_expires_at: string | null;
  checklist: Record<string, boolean> | null;
  status: "draft" | "live" | "hidden";
  confirmed_available_at: string | null;
  created_at?: string;
  updated_at?: string;
  /** Demo seed only: every demo listing is a sample, never a real property. */
  sample?: boolean;
}
export type ListingInput = Omit<Listing, "id" | "created_at" | "updated_at" | "brokerage"> & { id?: string };

export interface ListingFilters {
  sector?: string; maxRent?: number; minRent?: number; kind?: ListingKind; genderPref?: GenderPref; q?: string;
}

/** What match_candidates() returns. First name only, never a phone number. */
export interface Candidate {
  id: string;
  first_name: string;
  occupation: Occupation;
  role: Role;
  preferred_sectors: string[];
  budget_min: number | null;
  budget_max: number | null;
  gender: string | null;
  flatmate_gender_pref: string | null;
  answers: Answers;
  sample?: boolean;
}

export type ShortlistType = "listing" | "profile";
export interface ShortlistItem { target_type: ShortlistType; target_id: string; created_at: string }

export interface VisitRequest {
  id: string; user_id: string; listing_id: string; preferred_time: string; note: string | null;
  status: "new" | "called" | "done"; created_at: string;
}
export interface Report {
  id: string; reporter_id: string; target_type: ShortlistType; target_id: string; reason: string; created_at: string;
}
export interface Conversation {
  id: string; a: string; b: string; listing_id: string | null; created_at: string;
  other_id: string; other_name: string; last_message?: Message | null;
}
export interface Message { id: string; conversation_id: string; sender_id: string; body: string; created_at: string }
export interface RevealState { mine: boolean; theirs: boolean; phone?: string }
