// DEMO MODE seed data. Everything here is SAMPLE content: invented listings (no real addresses)
// and invented first-name-only people. Never replace with real people or real properties.
import type { Candidate, Listing } from "@/lib/types";

const DAY = 86400000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();
const dateOnly = (offsetDays: number) => iso(offsetDays).slice(0, 10);

const CHECKLIST = {
  main_door_lock: true, bedroom_lock: true, water_pressure: true, geyser: true, power_backup: true,
  fire_exit: true, lift: true, no_damp: true, mobile_signal: true, owner_id_seen: true, right_to_rent_seen: true,
};

type Seed = Pick<Listing, "kind" | "sector" | "locality" | "title" | "description" | "rent" | "deposit_months" | "maintenance"
  | "maintenance_payer" | "electricity_rule" | "electricity_rate" | "electricity_estimate" | "water" | "internet" | "cook_maid"
  | "lock_in_months" | "notice_days" | "room_size_sqft" | "furnishing" | "gender_pref"> & { availIn: number };

const seeds: Seed[] = [
  { kind: "room_in_flat", sector: "Sector 45", locality: "Near Huda City Centre side (sample)", title: "Sample — Room in a 3BHK, Sector 45",
    description: "Sample listing. A 12 x 11 ft room with a window, in a 3BHK shared with two working professionals. Society has power backup and a lift.",
    rent: 14000, deposit_months: 2, maintenance: 0, maintenance_payer: "included", electricity_rule: "per_unit", electricity_rate: 9, electricity_estimate: 1200,
    water: "Included", internet: "Included (shared 100 Mbps)", cook_maid: "Shared maid, about ₹1,000 a month", lock_in_months: 6, notice_days: 30, room_size_sqft: 132, furnishing: "semi", gender_pref: "any", availIn: 10 },
  { kind: "room_in_flat", sector: "Sector 49", locality: "Sample society", title: "Sample — Women-only room, Sector 49",
    description: "Sample listing. A 11 x 10 ft room in a 2BHK shared with one working woman. Attached balcony, geyser and wardrobe included.",
    rent: 16500, deposit_months: 2, maintenance: 1500, maintenance_payer: "tenant", electricity_rule: "meter", electricity_rate: null, electricity_estimate: 1400,
    water: "Included", internet: "Not installed, tenant can set up", cook_maid: "Not arranged", lock_in_months: 6, notice_days: 30, room_size_sqft: 110, furnishing: "full", gender_pref: "women", availIn: 5 },
  { kind: "room_in_flat", sector: "Sector 56", locality: "Sample society", title: "Sample — Budget room, Sector 56",
    description: "Sample listing. A simple 10 x 10 ft room in a 3BHK, five minutes from a metro station. Shared kitchen and living room.",
    rent: 9500, deposit_months: 1, maintenance: 0, maintenance_payer: "included", electricity_rule: "per_unit", electricity_rate: 8, electricity_estimate: 900,
    water: "Included", internet: "Included (shared)", cook_maid: "Not arranged", lock_in_months: 3, notice_days: 30, room_size_sqft: 100, furnishing: "semi", gender_pref: "men", availIn: 3 },
  { kind: "room_in_flat", sector: "Sector 57", locality: "Sample society", title: "Sample — Room with study desk, Sector 57",
    description: "Sample listing. A 12 x 10 ft room with a study desk and a bed, in a 2BHK shared with one student. Quiet building.",
    rent: 11500, deposit_months: 2, maintenance: 800, maintenance_payer: "tenant", electricity_rule: "per_unit", electricity_rate: 9, electricity_estimate: 1000,
    water: "Included", internet: "Included (shared 50 Mbps)", cook_maid: "Not arranged", lock_in_months: 6, notice_days: 30, room_size_sqft: 120, furnishing: "full", gender_pref: "any", availIn: 20 },
  { kind: "room_in_flat", sector: "Sector 62", locality: "Sample society", title: "Sample — Room near offices, Sector 62",
    description: "Sample listing. A 13 x 11 ft room in a 3BHK with a shared balcony. Walkable to office parks. Two flatmates, both working.",
    rent: 13500, deposit_months: 2, maintenance: 0, maintenance_payer: "owner", electricity_rule: "meter", electricity_rate: null, electricity_estimate: 1300,
    water: "Included", internet: "Included (shared 100 Mbps)", cook_maid: "Shared cook available, about ₹2,500 a month", lock_in_months: 6, notice_days: 30, room_size_sqft: 143, furnishing: "semi", gender_pref: "any", availIn: 15 },
  { kind: "room_in_flat", sector: "DLF Phase 3", locality: "Sample building", title: "Sample — Room in builder floor, DLF Phase 3",
    description: "Sample listing. A 12 x 12 ft room on the second floor of a builder floor, shared with one working professional. No lift, stairs only.",
    rent: 18000, deposit_months: 2, maintenance: 0, maintenance_payer: "included", electricity_rule: "per_unit", electricity_rate: 10, electricity_estimate: 1500,
    water: "Included", internet: "Included (shared)", cook_maid: "Shared maid, about ₹1,200 a month", lock_in_months: 6, notice_days: 30, room_size_sqft: 144, furnishing: "full", gender_pref: "any", availIn: 25 },
  { kind: "whole_flat", sector: "Sector 50", locality: "Sample society", title: "Sample — 1BHK, Sector 50",
    description: "Sample listing. A 1BHK of about 520 sq ft with a bedroom, living room, kitchen and one balcony. Society has a lift and power backup.",
    rent: 22000, deposit_months: 2, maintenance: 2000, maintenance_payer: "tenant", electricity_rule: "meter", electricity_rate: null, electricity_estimate: 1800,
    water: "Included", internet: "Not installed", cook_maid: "Not arranged", lock_in_months: 11, notice_days: 30, room_size_sqft: 520, furnishing: "semi", gender_pref: "any", availIn: 12 },
  { kind: "whole_flat", sector: "Sector 54", locality: "Sample society", title: "Sample — 2BHK, Sector 54",
    description: "Sample listing. A 2BHK of about 1,050 sq ft, two bedrooms, two bathrooms, covered parking. Good for two flatmates to split.",
    rent: 38000, deposit_months: 2, maintenance: 3500, maintenance_payer: "tenant", electricity_rule: "per_unit", electricity_rate: 9, electricity_estimate: 2500,
    water: "Included", internet: "Not installed", cook_maid: "Maid available, about ₹3,000 a month", lock_in_months: 11, notice_days: 30, room_size_sqft: 1050, furnishing: "semi", gender_pref: "any", availIn: 30 },
  { kind: "whole_flat", sector: "Sohna Road", locality: "Sample society", title: "Sample — 2BHK, Sohna Road",
    description: "Sample listing. A 2BHK of about 980 sq ft in a gated society with a gym. Unfurnished, with wardrobes and kitchen fittings.",
    rent: 27000, deposit_months: 2, maintenance: 2500, maintenance_payer: "owner", electricity_rule: "meter", electricity_rate: null, electricity_estimate: 2200,
    water: "Included", internet: "Not installed", cook_maid: "Not arranged", lock_in_months: 11, notice_days: 30, room_size_sqft: 980, furnishing: "unfurnished", gender_pref: "any", availIn: 18 },
  { kind: "whole_flat", sector: "Golf Course Road", locality: "Sample tower", title: "Sample — 3BHK, Golf Course Road",
    description: "Sample listing. A 3BHK of about 1,800 sq ft, fully furnished, with clubhouse access. Suited to a group of three working professionals.",
    rent: 95000, deposit_months: 3, maintenance: 8000, maintenance_payer: "tenant", electricity_rule: "meter", electricity_rate: null, electricity_estimate: 5000,
    water: "Included", internet: "Included (200 Mbps)", cook_maid: "Maid available, about ₹4,000 a month", lock_in_months: 12, notice_days: 60, room_size_sqft: 1800, furnishing: "full", gender_pref: "any", availIn: 40 },
];

/** Built at call time so verification dates are always "recent" in the demo. */
export function demoListings(): Listing[] {
  return seeds.map(({ availIn, ...s }, i) => ({
    ...s,
    id: `demo-l${i + 1}`,
    host_profile_id: null,
    available_from: dateOnly(availIn),
    photos: [],
    brokerage: 0 as const,
    verified_at: iso(-10 - i),
    verified_by: "Sample (demo)",
    verification_expires_at: iso(180),
    checklist: CHECKLIST,
    status: "live" as const,
    confirmed_available_at: iso(-3),
    sample: true,
  }));
}

// Answers are { questionId: optionId }; option ids are q<N>a..q<N>d = scale position 0..3.
const A = (v: number[]) => Object.fromEntries(v.map((x, i) => [`q${i + 1}`, `q${i + 1}${"abcd"[x]}`]));

/** Sample people: first names only, invented. Never real people. */
export const DEMO_PEOPLE: Candidate[] = [
  { id: "demo-p1", first_name: "Aanya", occupation: "professional", role: "seeker_flatmate", preferred_sectors: ["Sector 45", "Sector 49"], budget_min: 12000, budget_max: 18000, gender: "woman", flatmate_gender_pref: "women", answers: A([1, 2, 1, 1, 0, 1, 2, 1, 1, 1, 2, 1]), sample: true },
  { id: "demo-p2", first_name: "Rohan", occupation: "professional", role: "seeker_both", preferred_sectors: ["Sector 56", "Sector 57", "Sector 62"], budget_min: 9000, budget_max: 15000, gender: "man", flatmate_gender_pref: "any", answers: A([2, 1, 2, 2, 2, 2, 3, 2, 2, 2, 1, 1]), sample: true },
  { id: "demo-p3", first_name: "Meera", occupation: "student", role: "seeker_flatmate", preferred_sectors: ["Sector 14", "Sector 29"], budget_min: 8000, budget_max: 13000, gender: "woman", flatmate_gender_pref: "women", answers: A([0, 3, 0, 0, 0, 0, 1, 1, 3, 1, 2, 0]), sample: true },
  { id: "demo-p4", first_name: "Kabir", occupation: "professional", role: "room_host", preferred_sectors: ["Sector 54", "Sector 50"], budget_min: 15000, budget_max: 25000, gender: "man", flatmate_gender_pref: "any", answers: A([3, 1, 3, 3, 3, 3, 3, 3, 1, 3, 1, 2]), sample: true },
  { id: "demo-p5", first_name: "Ishita", occupation: "professional", role: "seeker_both", preferred_sectors: ["Sector 45", "Sector 50", "Sector 54"], budget_min: 14000, budget_max: 22000, gender: "woman", flatmate_gender_pref: "any", answers: A([1, 2, 2, 1, 1, 2, 2, 2, 2, 2, 3, 2]), sample: true },
  { id: "demo-p6", first_name: "Arjun", occupation: "student", role: "seeker_flatmate", preferred_sectors: ["Sector 57", "Sector 62"], budget_min: 8000, budget_max: 12000, gender: "man", flatmate_gender_pref: "men", answers: A([2, 0, 1, 2, 0, 1, 1, 0, 3, 0, 0, 0]), sample: true },
  { id: "demo-p7", first_name: "Sana", occupation: "professional", role: "room_host", preferred_sectors: ["Sector 49", "Sector 56"], budget_min: 12000, budget_max: 20000, gender: "woman", flatmate_gender_pref: "women", answers: A([0, 2, 1, 0, 0, 1, 1, 1, 2, 3, 3, 1]), sample: true },
  { id: "demo-p8", first_name: "Dev", occupation: "professional", role: "seeker_flat", preferred_sectors: ["DLF Phase 3", "Sohna Road"], budget_min: 16000, budget_max: 28000, gender: "man", flatmate_gender_pref: "any", answers: A([2, 2, 2, 2, 1, 2, 3, 3, 2, 1, 2, 3]), sample: true },
];
