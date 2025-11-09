import { HeroSection } from "../components/hero-section";

export default function Page() {
  return (
    <div className="min-h-screen bg-[color:var(--hb-background)]">
      <HeroSection />

      <section
        id="journey"
        className="mx-auto max-w-5xl px-6 pb-24 text-center lg:text-left"
      >
        <h2 className="text-3xl font-semibold text-hb-text">
          A Hirebuddy pipeline that introduces itself
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-hb-subtle">
          Hirebuddy automatically issues a bespoke mailbox for every new candidate.
          The address is recorded in Supabase (`user_mailboxes`), encrypted, and handed to
          our outreach agents. From there, every message—first contact, follow up, and
          recruiter handoff—stays in one thread.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-hb-border bg-white p-6 text-left shadow-card"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-500">
                {item.eyebrow}
              </p>
              <h3 className="mt-3 text-lg font-semibold text-hb-text">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-hb-subtle">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const highlights = [
  {
    eyebrow: "Inbox provisioning",
    title: "Supabase records the mailbox instantly",
    description:
      "The moment a user signs up, we call the deployed Edge Function. It stores the new mailbox in `user_mailboxes`, ready for operations and compliance teams.",
  },
  {
    eyebrow: "AI outreach",
    title: "Agents compose recruiter-ready threads",
    description:
      "Messages originate from the candidate inbox, so replies land where the conversation started. Recruiters inherit warm leads, not cold pitches.",
  },
  {
    eyebrow: "Seamless handoff",
    title: "Talent leads step in when recruiters respond",
    description:
      "Once the recruiter replies, Hirebuddy loops in your talent lead without exposing automation. Hirebuddy keeps transcripts synced so nothing gets lost between systems.",
  },
];
