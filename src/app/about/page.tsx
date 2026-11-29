import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Eye,
  FlaskConical,
  Globe2,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import MarketingLayout from "@/components/MarketingLayout";

const principles = [
  {
    icon: BookOpenCheck,
    title: "Clear, structured learning",
    description: "Build understanding through well-organized lessons, practical examples, and a steady path from foundations to deeper ideas.",
    tone: "bg-[#eaf0fb] text-[#607b9f]",
  },
  {
    icon: FlaskConical,
    title: "Practice that makes ideas real",
    description: "Connect concepts to application with guided activities and interactive learning experiences as the platform grows.",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: Globe2,
    title: "Learning without distance",
    description: "Make useful knowledge easier to reach for Somali learners, wherever they live and whatever stage they are at.",
    tone: "bg-amber-50 text-amber-700",
  },
];

export default function AboutPage() {
  return (
    <MarketingLayout fullWidthContent>
      <div className="w-full bg-white text-[#0f172a]">
        <section className="border-b border-[#e5eaf2] bg-[#f8faff]">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-9 lg:px-10 lg:py-12">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#373dbb]">
                <span className="h-0.5 w-5 bg-[#f59e0b]" aria-hidden="true" />
                About Sarmad
              </p>
              <h1 className="mt-3 text-[34px] font-semibold leading-[1.12] text-[#0f172a] sm:text-[38px]">
                Learning that connects knowledge to possibility.
              </h1>
              <p className="mt-3 max-w-[470px] text-[15px] leading-6 text-[#58677d]">
                Sarmad is a learning platform focused on making education clear, practical, and easier to access for Somali learners around the world.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link href="/courses" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2">
                  Explore courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href="#mission" className="inline-flex min-h-10 items-center rounded-md border border-[#d7e1ee] bg-white px-4 text-sm font-medium text-[#40516a] transition hover:border-[#b9c7dd] hover:text-[#373dbb]">
                  Our purpose
                </a>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-lg border border-[#dce4f1] bg-[#eef2ff]">
              <Image
                src="/hero.png"
                alt="A learner exploring an online lesson"
                width={1536}
                height={1024}
                priority
                className="h-auto max-h-[285px] w-full object-contain"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </section>

        <section id="mission" className="scroll-mt-20 border-b border-[#e7edf4] bg-white">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:px-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#607b9f]">Our purpose</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">A more useful way to learn.</h2>
            </div>
            <div className="grid gap-7 sm:grid-cols-2">
              <div className="border-l-2 border-[#373dbb] pl-5">
                <div className="flex items-center gap-2 text-[#373dbb]"><Lightbulb className="h-4 w-4" /><h3 className="text-sm font-semibold text-[#172033]">Our mission</h3></div>
                <p className="mt-3 text-sm leading-6 text-[#58677d]">To make reliable learning easier to access and understand, with lessons that help learners turn knowledge into confidence and capability.</p>
              </div>
              <div className="border-l-2 border-[#f59e0b] pl-5">
                <div className="flex items-center gap-2 text-amber-600"><Eye className="h-4 w-4" /><h3 className="text-sm font-semibold text-[#172033]">Our vision</h3></div>
                <p className="mt-3 text-sm leading-6 text-[#58677d]">A trusted learning destination where Somali students can explore ideas, practice skills, and keep growing throughout their lives.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f8faff]">
          <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12 lg:px-10">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#373dbb]">What guides us</p>
                <h2 className="mt-2 text-2xl font-semibold text-[#0f172a]">Learning designed around people.</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#58677d]">Every part of Sarmad should make it easier to understand, apply, and continue learning.</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {principles.map(({ icon: Icon, title, description, tone }) => (
                <article key={title} className="rounded-md border border-[#dbe4ef] bg-white p-5">
                  <span className={`grid h-10 w-10 place-items-center rounded-md ${tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <h3 className="mt-4 text-base font-semibold text-[#172033]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#64748b]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-[#e5eaf2] bg-white" aria-labelledby="contact-title">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:px-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#373dbb]">Get in touch</p>
              <h2 id="contact-title" className="mt-2 text-2xl font-semibold text-[#0f172a]">We would love to hear from you.</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-[#58677d]">Questions, ideas, or partnership inquiries? Reach the Sarmad team in Mogadishu.</p>
              <address className="mt-6 not-italic">
                <div className="flex items-start gap-3 border-t border-[#e7edf4] py-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eaf0fb] text-[#607b9f]"><MapPin className="h-4 w-4" aria-hidden="true" /></span>
                  <div><p className="text-xs font-medium text-[#64748b]">Learning center</p><p className="mt-1 text-sm font-semibold text-[#172033]">Mogadishu, Somalia</p></div>
                </div>
                <a href="mailto:info@sarmadplatform.com" className="flex items-start gap-3 border-t border-[#e7edf4] py-4 hover:text-[#373dbb]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eaf0fb] text-[#607b9f]"><Mail className="h-4 w-4" aria-hidden="true" /></span>
                  <div><p className="text-xs font-medium text-[#64748b]">Email</p><p className="mt-1 text-sm font-semibold">info@sarmadplatform.com</p></div>
                </a>
                <a href="tel:+252611234567" className="flex items-start gap-3 border-y border-[#e7edf4] py-4 hover:text-[#373dbb]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eaf0fb] text-[#607b9f]"><Phone className="h-4 w-4" aria-hidden="true" /></span>
                  <div><p className="text-xs font-medium text-[#64748b]">Phone</p><p className="mt-1 text-sm font-semibold">+252 61 1234567</p></div>
                </a>
              </address>
            </div>
            <div className="min-h-[280px] overflow-hidden rounded-md border border-[#dbe4ef] bg-[#eef3fa] sm:min-h-[340px]">
              <iframe
                title="Map showing Mogadishu, Somalia"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3859.8026910944295!2d45.343105!3d2.046974!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMsKwMDInMjAuMiJOIDQ1wrAyMCcyOS4yIkU!5e0!3m2!1sen!2s!4v1695450000000!5m2!1sen!2s"
                className="h-full min-h-[280px] w-full border-0 sm:min-h-[340px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}
