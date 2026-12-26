import Link from "next/link";
import SarmadLogo from "@/components/SarmadLogo";

const footerLinks = [
  { href: "/insights", label: "Insights" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
];

export default function Footer() {
  return (
    <footer className="w-full bg-[#20256f] px-5 py-2 text-white sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 sm:min-h-9 sm:flex-row sm:justify-between sm:gap-5">
        <div className="flex items-center">
          <SarmadLogo variant="dark" small />
        </div>

        <p className="order-3 text-center text-xs text-white/70 sm:order-none">
          &copy; {new Date().getFullYear()} Sarmad. All rights reserved.
        </p>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
          {footerLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-white/80 transition hover:text-[#ffd84d] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
