import Link from "next/link";

/** The dark card under the lifespan pages that leads on to the calculator. */
export default function PlanEveryReplacement({ className = "" }: { className?: string }) {
  return (
    <section className={`rounded-lg bg-panel p-6 text-white ${className}`}>
      <h2 className="text-2xl font-extrabold tracking-tight text-balance">Plan every replacement in your building</h2>
      <p className="mt-2 text-on-panel-muted">
        List your roof, HVAC, water heaters and more to get a 10-year forecast and one monthly reserve number.
      </p>
      <Link href="/capex-calculator" className="mt-4 inline-block rounded-lg bg-accent px-4 py-2 font-bold text-on-accent hover:bg-accent-hover">
        Open the free CapEx calculator
      </Link>
    </section>
  );
}
