export default function HomeLoading() {
  return (
    <main className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-3">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <span className="font-heading text-text-muted text-sm tracking-wide">
              Loading flights...
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}