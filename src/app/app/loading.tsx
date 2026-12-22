// Shown at once while a signed-in page reads its data (My properties, a property,
// Add a property), so a tap visibly does something. It also lets Next prefetch these pages.
export default function AppLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-8 sm:px-6" role="status" aria-label="Loading">
      <div className="h-9 w-56 motion-safe:animate-pulse rounded-lg bg-tint" aria-hidden="true" />
      <div className="mt-8 grid gap-4 md:grid-cols-2" aria-hidden="true">
        <div className="h-40 motion-safe:animate-pulse rounded-lg bg-tint" />
        <div className="h-40 motion-safe:animate-pulse rounded-lg bg-tint" />
        <div className="h-40 motion-safe:animate-pulse rounded-lg bg-tint" />
      </div>
    </div>
  );
}
