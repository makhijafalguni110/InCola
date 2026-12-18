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
