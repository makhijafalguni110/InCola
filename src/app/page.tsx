import { Button } from "@/components/Button";
import { ContactRows } from "@/components/ContactRows";
import { CostCard } from "@/components/CostCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HowItWorks } from "@/components/HowItWorks";
import { MatchDemo } from "@/components/MatchDemo";
import { Placeholder } from "@/components/Placeholder";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { SUPPORT } from "@/content/site";

const wrap = "mx-auto max-w-[1120px] px-4 sm:px-6";
const section = "py-12 lg:py-20";

export default function Home() {
  return (
    <>
      <Header variant="marketing" />
      <main>
        {/* Hero */}
        <section className={`${wrap} ${section} grid gap-10 lg:grid-cols-12 lg:items-center`}>
          <div className="lg:col-span-7">
            <h1 className="font-display text-3xl font-bold lg:text-4xl">Right place. Right people.</h1>
            <p className="mt-4 max-w-xl text-lg text-ink-2">
              Verified flats and flatmates in Gurugram. Every flat visited by us. ₹0 brokerage.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Button href="/signin" size="lg">Get started</Button>
              <a href="#verification" className="flex min-h-12 items-center font-semibold underline underline-offset-4 hover:text-accent">See how we verify</a>
            </div>
            <p className="mt-6 text-sm text-ink-2">
              ₹0 brokerage <span aria-hidden="true">·</span> Full monthly cost shown up front <span aria-hidden="true">·</span> Real people on call
            </p>
          </div>
          <div className="lg:col-span-5">
            <Placeholder caption="PHOTO: a founder and an owner at the door of a verified flat. The badge is a sample, shown as an example." ratio="4 / 5">
              <div className="absolute bottom-3 left-3"><VerifiedBadge date="12 Dec 2026" verifier="Example" size="sm" /></div>
            </Placeholder>
          </div>
        </section>

        {/* Verification */}
        <section id="verification" className={`border-t border-line ${section}`}>
          <div className={wrap}>
            <h2 className="font-display text-2xl font-bold lg:text-3xl">Every flat visited by us.</h2>
            <p className="mt-3 max-w-2xl text-ink-2">Before a flat goes live, one of us goes there. We take the photos, measure the rooms and check the papers. You only see flats we have seen.</p>
            <ol className="mt-8 max-w-2xl divide-y divide-line border-y border-line">
              {[
                "We meet the owner and check their ID and ownership papers.",
                "We take every photo ourselves and measure each room.",
                "We check locks, water, power and the lift, then publish with the date and our name.",
              ].map((t, i) => (
                <li key={t} className="flex gap-4 py-4"><span className="font-display text-xl font-bold text-accent">{i + 1}</span><span>{t}</span></li>
              ))}
            </ol>
            <p className="mt-4 max-w-2xl text-sm text-ink-2">We don&apos;t come along on your visits. For any visit, call us and we&apos;ll pick up.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <Placeholder caption="PHOTO: laser tape measuring a bedroom wall" ratio="4 / 3" />
              <Placeholder caption="PHOTO: verification checklist on a phone" ratio="4 / 3" />
              <Placeholder caption="PHOTO: main-door lock being checked" ratio="4 / 3" />
            </div>
          </div>
        </section>

        {/* Cost */}
        <section className={`bg-paper ${section}`}>
          <div className={`${wrap} grid gap-8 lg:grid-cols-2 lg:items-center`}>
            <div>
              <h2 className="font-display text-2xl font-bold lg:text-3xl">The full monthly cost, before you call.</h2>
              <p className="mt-3 max-w-md text-ink-2">No surprises on deposit, maintenance or electricity. Every listing shows all of it.</p>
            </div>
            <CostCard
              example
              allIn="₹18,400"
              moveIn="₹44,200"
              rows={[
                { label: "Rent", value: "₹14,000" },
                { label: "Deposit", value: "₹28,000", note: "2 months" },
                { label: "Maintenance", value: "₹2,200", note: "Tenant pays" },
                { label: "Electricity", value: "₹8 / unit", note: "Prepaid meter · est. ₹2,200/mo" },
                { label: "Brokerage", value: "₹0" },
              ]}
            />
          </div>
        </section>

        {/* How it works */}
        <section id="how" className={section}>
          <div className={wrap}>
            <h2 className="mb-8 font-display text-2xl font-bold lg:text-3xl">How it works</h2>
            <HowItWorks />
          </div>
        </section>

        {/* Matching teaser */}
        <section className={`border-t border-line ${section}`}>
          <div className={`${wrap} grid gap-8 lg:grid-cols-2 lg:items-center`}>
            <div>
              <h2 className="font-display text-2xl font-bold lg:text-3xl">Match on how you live, not how you say you live.</h2>
              <p className="mt-3 max-w-md text-ink-2">Instead of &lsquo;do you smoke?&rsquo;, we ask what you&apos;d do on a Friday night. Then we show why two people fit.</p>
              <div className="mt-6"><Button href="/signin">Try the questions</Button></div>
            </div>
            <MatchDemo />
          </div>
        </section>

        {/* Support */}
        <section id="support" className={`bg-paper ${section}`}>
          <div className={wrap}><div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold lg:text-3xl">Stuck? Talk to a person.</h2>
            <p className="mt-3 text-ink-2">{SUPPORT.hours}. {SUPPORT.replyPromise}.</p>
            <div className="mt-6"><ContactRows /></div>
          </div></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
