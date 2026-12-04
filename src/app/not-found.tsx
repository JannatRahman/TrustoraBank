import Link from "next/link";
import { Landmark, ArrowLeft, LayoutDashboard, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-ui-page px-4 py-12 sm:px-6 lg:px-8">
      {/* Decorative gradient blur backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#DBE2EF] opacity-60 blur-3xl dark:bg-[#3F72AF]/20" />
        <div className="absolute -bottom-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#3F72AF] opacity-10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-ui-border bg-ui-card p-8 text-center shadow-xl sm:p-10">
        {/* Trustora Bank Brand Badge */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-ui-border bg-ui-page text-ui-primary shadow-inner">
          <Landmark className="h-8 w-8 text-ui-brand" />
        </div>

        {/* 404 Code Badge */}
        <div className="inline-flex items-center gap-1.5 rounded-full bg-ui-info-bg px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-ui-info-fg ring-1 ring-inset ring-ui-info-border">
          <Compass className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: "8s" }} />
          404 Error
        </div>

        {/* Primary Heading */}
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ui-primary sm:text-4xl">
          Page Not Found
        </h1>

        {/* Friendly explanation */}
        <p className="mt-3 text-sm leading-relaxed text-ui-muted sm:text-base">
          The requested page could not be found or may have moved.
          Please check the URL or use the secure navigation below to return to your banking operations.
        </p>

        {/* Action Controls */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
          <Link
            href="/"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-ui-btn px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-ui-btn-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-brand"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Homepage
          </Link>

          <Link
            href="/dashboard/customer"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-ui-border bg-ui-card px-5 py-3 text-sm font-semibold text-ui-primary shadow-sm transition hover:bg-ui-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ui-brand"
          >
            <LayoutDashboard className="h-4 w-4 text-ui-brand" />
            Go to Dashboard
          </Link>
        </div>

        {/* Security / Help Assurance */}
        <div className="mt-8 border-t border-ui-border-subtle pt-6">
          <p className="text-xs text-ui-muted">
            Need assistance with an active account? Contact{" "}
            <Link
              href="/#contact"
              className="cursor-pointer font-medium text-ui-brand hover:underline"
            >
              Trustora Support
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
