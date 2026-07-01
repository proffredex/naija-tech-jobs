import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-5 py-20 text-center">
      <h1 className="font-display text-3xl font-bold text-pine-700">Role not found</h1>
      <p className="mt-2 text-ink-700">This job may have expired or been filled.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-pine-700 px-5 py-2.5 text-sand-50">
        Browse open roles →
      </Link>
    </div>
  );
}
