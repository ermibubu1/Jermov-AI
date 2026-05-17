import { LinkButton } from "@/components/ui";
import { PLANS } from "@/lib/plans";

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white">Choose your plan</h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
          Start free, upgrade when you need unlimited practice and advanced analytics.
          Payments via Stripe can be connected for production launch.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`flex flex-col rounded-2xl border p-6 ${
              plan.highlighted
                ? "border-indigo-500/60 bg-indigo-500/5 shadow-xl shadow-indigo-500/10"
                : "border-slate-800 bg-slate-900/40"
            }`}
          >
            {plan.highlighted && (
              <span className="mb-2 text-xs font-semibold uppercase text-indigo-400">
                Most popular
              </span>
            )}
            <h2 className="text-xl font-bold text-white">{plan.name}</h2>
            <p className="mt-2">
              <span className="text-3xl font-bold text-white">{plan.price}</span>
              <span className="text-slate-500"> {plan.priceNote}</span>
            </p>
            <p className="mt-3 text-sm text-slate-400">{plan.description}</p>
            <ul className="mt-6 flex-1 space-y-2 text-sm text-slate-300">
              {plan.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
            <LinkButton
              href={plan.id === "enterprise" ? "mailto:sales@aiinterviewcoach.com" : "/register"}
              variant={plan.highlighted ? "primary" : "secondary"}
              className="mt-8 w-full"
            >
              {plan.cta}
            </LinkButton>
          </div>
        ))}
      </div>

      <p className="mt-12 text-center text-sm text-slate-500">
        Enterprise plans include institutional dashboards and bulk licensing for
        universities and career centers.
      </p>
    </div>
  );
}
