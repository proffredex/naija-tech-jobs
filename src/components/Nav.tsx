import Link from "next/link";
import Image from "next/image";
import logo from "@/components/logo-full.svg";

export default function Nav() {
  return (
    <header className="border-b border-sand-200 bg-sand-50/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/" className="font-display text-lg font-bold text-pine-700">
          <Image src={logo} alt="Naija Tech Jobs" width={320} height={72} className="h-16 w-auto" priority />
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/" className="text-ink-700 hover:text-pine-700">
            Browse jobs
          </Link>
          <Link href="/how-we-vet" className="hidden text-ink-700 hover:text-pine-700 sm:inline">
            How we vet
          </Link>
          <Link
            href="/post"
            className="rounded-full bg-pine-700 px-4 py-2 font-medium text-sand-50 hover:bg-pine-600"
          >
            Post a job
          </Link>
        </nav>
      </div>
    </header>
  );
}
