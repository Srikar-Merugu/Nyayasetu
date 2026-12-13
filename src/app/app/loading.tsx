export default function AppLoading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-6">
      <div className="h-8 w-64 rounded-md bg-slate-200" />
      <div className="h-4 w-96 rounded-md bg-slate-100" />
      <div className="grid gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-lg border border-slate-200 bg-white p-5" />
        ))}
      </div>
      <div className="h-80 rounded-lg border border-slate-200 bg-white" />
    </div>
  );
}
