import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center text-sm text-slate-500 sm:flex-row sm:text-left">
        <p>© {new Date().getFullYear()} AI Interview Coach. Democratizing career preparation.</p>
        <div className="flex gap-6">
          <Link href="/pricing" className="hover:text-slate-300">
            Pricing
          </Link>
          <Link href="/register" className="hover:text-slate-300">
            Sign up
          </Link>
        </div>
      </div>
    </footer>
  );
}
