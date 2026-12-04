"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  CreditCard,
  ArrowLeftRight,
  ArrowDownUp,
  Landmark,
  Key,
  Lock,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

export default function LandingSections() {
  return (
    <div className="w-full bg-ui-page text-ui-primary">
      {/* SECTION A: Banking Made Simple */}
      <section id="services" className="relative scroll-mt-20 border-t border-ui-border bg-ui-card py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* High-Resolution Image Container */}
            <div className="relative order-2 overflow-hidden rounded-3xl border border-ui-border bg-ui-page p-2 shadow-xl shadow-[#112D4E]/5 lg:order-1">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-[16/11]">
                <Image
                  src="/images/landing/banking-app.jpg"
                  alt="Customer managing digital banking on a smartphone with seamless real-time analytics"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#112D4E]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6">
                  <span className="inline-block rounded-full bg-[#3F72AF]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    Real-Time Dashboard
                  </span>
                  <p className="mt-2 text-base font-semibold text-white sm:text-lg">
                    Instant access to balances, transfers, and statements.
                  </p>
                </div>
              </div>
            </div>

            {/* Content Beside Image */}
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-ui-border bg-ui-page px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-ui-brand">
                <span>Banking Made Simple</span>
              </div>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ui-primary sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
                Complete Financial Control, <br className="hidden sm:inline" />
                Right at Your Fingertips.
              </h2>

              <p className="mt-5 text-base leading-relaxed text-ui-secondary sm:text-lg">
                Manage your everyday banking without branches or paperwork. Open savings and checking accounts, initiate instant transfers, request deposits, and track expenditures through an intuitive digital interface built for clarity.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 text-sm font-medium text-ui-primary">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-ui-brand" />
                  <span>Instant internal account transfers</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-medium text-ui-primary">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-ui-brand" />
                  <span>Real-time balance notifications</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-medium text-ui-primary">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-ui-brand" />
                  <span>Downloadable CSV and PDF statements</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-medium text-ui-primary">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-ui-brand" />
                  <span>Zero hidden maintenance fees</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ui-btn px-6 py-3.5 text-sm font-semibold text-ui-btn-fg shadow-md transition-all hover:-translate-y-0.5 hover:bg-ui-btn-hover hover:shadow-lg"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/services"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ui-border bg-ui-card px-6 py-3.5 text-sm font-semibold text-ui-primary transition-all hover:-translate-y-0.5 hover:border-ui-brand hover:text-ui-brand"
                >
                  Explore All Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: Everyday Banking Services */}
      <section className="border-t border-ui-border bg-ui-page py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-ui-brand">
              Everyday Banking Services
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-ui-primary sm:text-3xl">
              Essential Tools for Every Financial Goal
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ui-muted sm:text-base">
              Streamlined financial products engineered for security, speed, and day-to-day dependability.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: CreditCard,
                title: "Bank Accounts",
                desc: "Flexible Savings, Current, and Business accounts with real-time balance tracking.",
                href: "/services",
              },
              {
                icon: ArrowLeftRight,
                title: "Money Transfers",
                desc: "Send and receive funds between accounts instantly with automated transaction fees.",
                href: "/services",
              },
              {
                icon: ArrowDownUp,
                title: "Deposits & Withdrawals",
                desc: "Submit deposit proofs and request secure cash withdrawals with staff approval workflows.",
                href: "/services",
              },
              {
                icon: Landmark,
                title: "Loan Services",
                desc: "Apply for structured financing with clear amortization schedules and predictable EMIs.",
                href: "/loans",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="group relative flex flex-col justify-between rounded-2xl border border-ui-border bg-ui-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-ui-brand hover:shadow-md"
                >
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ui-info-bg text-ui-info-fg transition-colors group-hover:bg-ui-btn group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-ui-primary">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ui-muted">
                      {card.desc}
                    </p>
                  </div>
                  <Link
                    href={card.href}
                    className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ui-brand transition-colors group-hover:text-ui-primary"
                  >
                    Learn More
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION C: Security You Can Trust */}
      <section id="security" className="relative scroll-mt-20 border-t border-ui-border bg-ui-card py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-ui-border bg-ui-page px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-ui-brand">
                <span>Security You Can Trust</span>
              </div>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ui-primary sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
                Defensive Engineering to Safeguard Your Wealth.
              </h2>

              <p className="mt-5 text-base leading-relaxed text-ui-secondary sm:text-lg">
                Every transaction and authentication request is verified through multi-tier authorization layers and tamper-proof database transactions.
              </p>

              <div className="mt-8 space-y-5">
                {[
                  {
                    icon: ShieldCheck,
                    title: "Secure Authentication",
                    desc: "Protected by Better Auth session verification and server-side RBAC isolating Customer, Staff, and Admin boundaries.",
                  },
                  {
                    icon: Key,
                    title: "Transaction PIN Protection",
                    desc: "One-way salted bcrypt-hashed PINs required for withdrawals and transfers, backed by brute-force lockouts and email recovery.",
                  },
                  {
                    icon: Lock,
                    title: "Account Security",
                    desc: "Active status enforcement across sensitive endpoints immediately halts unauthorized access for restricted profiles.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex gap-4 rounded-xl border border-ui-border bg-ui-page p-4 transition-colors hover:border-ui-brand/60 hover:bg-ui-elevated"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ui-info-bg text-ui-info-fg">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-ui-primary">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-ui-muted">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8">
                <Link
                  href="/security"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ui-btn px-6 py-3.5 text-sm font-semibold text-ui-btn-fg shadow-md transition-all hover:-translate-y-0.5 hover:bg-ui-btn-hover hover:shadow-lg"
                >
                  View Full Security Architecture
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-ui-border bg-ui-page p-2 shadow-xl shadow-[#112D4E]/5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-[16/11]">
                <Image
                  src="/images/landing/security-vault.jpg"
                  alt="High security financial technology infrastructure and data integrity vault"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#112D4E]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6">
                  <span className="inline-block rounded-full bg-[#112D4E]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    Multi-Document ACID Integrity
                  </span>
                  <p className="mt-2 text-base font-semibold text-white sm:text-lg">
                    Every monetary movement is cryptographically validated and logged.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D: Financing Your Next Step */}
      <section id="loans" className="relative scroll-mt-20 border-t border-ui-border bg-ui-page py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="relative overflow-hidden rounded-3xl border border-ui-border bg-ui-card p-2 shadow-xl shadow-[#112D4E]/5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-[16/11]">
                <Image
                  src="/images/landing/loan-consultation.jpg"
                  alt="Professional financial consultation session discussing loan options and repayment schedules"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#112D4E]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6">
                  <span className="inline-block rounded-full bg-[#3F72AF]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    Predictable Repayment Schedules
                  </span>
                  <p className="mt-2 text-base font-semibold text-white sm:text-lg">
                    Transparent tenure choices and calculated monthly EMIs.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-ui-border bg-ui-card px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-ui-brand">
                <span>Financing Your Next Step</span>
              </div>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ui-primary sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
                Structured Financing with Predictable Installments.
              </h2>

              <p className="mt-5 text-base leading-relaxed text-ui-secondary sm:text-lg">
                Whether you are planning personal aspirations, home improvements, or business expansion, Trustora Bank delivers streamlined loan origination with clear monthly schedules and direct account disbursement.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  {
                    title: "Personal, Home & Business Financing",
                    desc: "Select the loan category tailored to your specific financial milestone.",
                  },
                  {
                    title: "Staff Review & Admin Approval Pipeline",
                    desc: "Track your application status from initial review to final disbursement.",
                  },
                  {
                    title: "Integrated Amortization Breakdown",
                    desc: "View principal and interest calculations before submitting your request.",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ui-info-bg text-ui-info-fg">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-ui-primary">{item.title}</h4>
                      <p className="text-xs text-ui-muted">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/loans"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ui-btn px-6 py-3.5 text-sm font-semibold text-ui-btn-fg shadow-md transition-all hover:-translate-y-0.5 hover:bg-ui-btn-hover hover:shadow-lg"
                >
                  View Loan Options
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E: About Trustora */}
      <section id="about" className="relative scroll-mt-20 border-t border-ui-border bg-ui-card py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-ui-border bg-ui-page px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-ui-brand">
                <span>About Trustora Bank</span>
              </div>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ui-primary sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
                Built on Trust, Modernized for Digital Reliability.
              </h2>

              <p className="mt-5 text-base leading-relaxed text-ui-secondary sm:text-lg">
                Trustora Bank was engineered to replace outdated, opaque banking systems with modern digital infrastructure. We combine institutional security protocols with user-first software design to empower customers, staff, and administrators alike.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-ui-border bg-ui-page p-4 text-left">
                  <p className="text-2xl font-extrabold text-ui-primary">24/7</p>
                  <p className="mt-1 text-xs font-medium text-ui-muted">Continuous digital service availability</p>
                </div>
                <div className="rounded-xl border border-ui-border bg-ui-page p-4 text-left">
                  <p className="text-2xl font-extrabold text-ui-brand">100%</p>
                  <p className="mt-1 text-xs font-medium text-ui-muted">Server-side authorization enforcement</p>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href="/about"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-ui-border bg-ui-card px-6 py-3.5 text-sm font-semibold text-ui-primary transition-all hover:-translate-y-0.5 hover:border-ui-brand hover:text-ui-brand"
                >
                  Learn About Us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-ui-border bg-ui-page p-2 shadow-xl shadow-[#112D4E]/5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:aspect-[16/11]">
                <Image
                  src="/images/landing/trustora-team.jpg"
                  alt="Trustora professional banking team collaborating in a modern corporate headquarters"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#112D4E]/70 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-6">
                  <span className="inline-block rounded-full bg-[#112D4E]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    Institutional Governance
                  </span>
                  <p className="mt-2 text-base font-semibold text-white sm:text-lg">
                    Dedicated to transparency, compliance, and financial integrity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F: Final Call to Action */}
      <section className="relative overflow-hidden border-t border-transparent bg-[#112D4E] py-14 dark:border-ui-border dark:bg-[#0B192C] sm:py-16">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#3F72AF]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#3F72AF]/15 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-7 lg:px-8">
          <span className="inline-block rounded-full bg-[#3F72AF]/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#DBE2EF]">
            Ready to Get Started?
          </span>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            Experience a Smarter, Safer Way to Bank Today.
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#DBE2EF] sm:text-base">
            Open your account in minutes or access your existing portal to manage balances, review loan applications, and execute transactions.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#112D4E] shadow-md transition-all hover:-translate-y-0.5 hover:bg-gray-100 hover:shadow-lg"
            >
              Open an Account
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/login"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/30 bg-transparent px-7 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white/10"
            >
              Customer Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
