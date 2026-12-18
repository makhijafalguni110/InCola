import { DEMO_PEOPLE } from "@/content/demo-seed";
import { compatibility, listingFit, passesHardFilters, type Fit, type Reason } from "@/lib/matching";
import type { Candidate, Listing } from "@/lib/types";
import { getMyAnswers, getMyProfile } from "./profile";
import { listListings } from "./listings";
import { demoBlockedIds } from "./blocks";
import { db, isDemo } from "./shared";

export interface MatchResult extends Candidate { score: number; reasons: Reason[]; compared: number }
export interface ListingFitResult extends Fit { listing: Listing }

/** People who pass the hard filters, best compatibility first. Empty until you have a profile + answers. */
export async function listMatches(): Promise<MatchResult[]> {
  const [profile, answers] = await Promise.all([getMyProfile(), getMyAnswers()]);
  if (!profile || !answers) return [];
  let candidates: Candidate[];
  if (isDemo()) candidates = DEMO_PEOPLE.filter((c) => !demoBlockedIds().includes(c.id));
  else {
    const { data, error } = await db().rpc("match_candidates");
    if (error) throw error;
    candidates = (data ?? []) as Candidate[];
  }
  return candidates
    .filter((c) => passesHardFilters(profile, c))
    .map((c) => ({ ...c, ...compatibility(answers, c.answers) }))
    .sort((a, b) => b.score - a.score);
}

/** Live listings ranked by fit to your profile. No paid boosts: score is the only sort. */
export async function listListingFits(): Promise<ListingFitResult[]> {
  const [profile, listings] = await Promise.all([getMyProfile(), listListings()]);
  if (!profile) return listings.map((listing) => ({ listing, score: 50, reasons: [] }));
  return listings.map((listing) => ({ listing, ...listingFit(profile, listing) })).sort((a, b) => b.score - a.score);
}
