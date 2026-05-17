import Link from "next/link";
import { LinkButton } from "@/components/ui";
import { PLANS } from "@/lib/plans";

const features = [
  {
    title: "CV-tailored questions",
    description:
      "Paste your résumé and job description — our AI designs interviews specific to your profile and target role.",
    icon: "📄",
  },
  {
    title: "Adaptive follow-ups",
    description:
      "Unlike scripted tools, the interviewer asks dynamic follow-up questions based on your answers.",
    icon: "🔄",
  },
  {
    title: "Voice practice",
    description:
      "Speak your answers aloud with speech-to-text and hear questions read back — like a real interview.",
    icon: "🎙️",
  },
  {
    title: "Personalized reports",
    description:
      "Receive detailed feedback on strengths, improvements, and strategies after every session.",
    icon: "📊",
  },
];

export default function HomePage() {
  return (
    <div className="bg-grid">
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-indigo-500/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="mb-4 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1 text-sm text-indigo-300">
            AI-powered · 24/7 · Personalized
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Master your next interview with{" "}
            <span className="gradient-text">adaptive AI coaching</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Realistic mock interviews tailored to your CV and dream job. Practice
            with voice, get adaptive follow-ups, and receive actionable feedback.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <LinkButton href="/register" className="px-8 py-3 text-base">
              Start practicing free
            </LinkButton>
            <LinkButton href="/pricing" variant="secondary" className="px-8 py-3 text-base">
              View pricing
            </LinkButton>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            2 free sessions/month · No credit card required
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-white sm:text-3xl">
          Why candidates choose us
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6"
            >
              <span className="text-3xl">{f.icon}</span>
              <h3 className="mt-4 font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-white">How it works</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            ["1", "Add your details", "Job description, skills, and CV."],
            ["2", "Mock interview", "Voice or text with adaptive follow-ups."],
            ["3", "Get your report", "Scores, strengths, and strategies."],
          ].map(([step, title, desc]) => (
            <li key={step} className="text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20 text-lg font-bold text-indigo-300">
                {step}
              </span>
              <h3 className="mt-4 font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-white">Simple pricing</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl border p-6 ${
                plan.highlighted
                  ? "border-indigo-500/60 bg-indigo-500/5"
                  : "border-slate-800 bg-slate-900/40"
              }`}
            >
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <p className="mt-2 text-2xl font-bold text-white">
                {plan.price}
                <span className="text-sm font-normal text-slate-500">
                  {" "}
                  {plan.priceNote}
                </span>
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center">
          <Link href="/pricing" className="text-indigo-400 hover:text-indigo-300">
            See full plan comparison →
          </Link>
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-3xl font-bold text-white">
          Ready for your next interview?
        </h2>
        <LinkButton href="/register" className="mt-8 px-8 py-3 text-base">
          Create free account
        </LinkButton>
      </section>
    </div>
  );
}
