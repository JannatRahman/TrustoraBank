import Link from "next/link";
import { ShieldAlert, ArrowLeft, LockKeyhole, Home } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ui-page-alt px-4 py-12">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#DBEAFE]/50 blur-3xl dark:bg-[#3F72AF]/15" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#BFDBFE]/40 blur-3xl dark:bg-[#1E3A5F]/20" />

      <div className="relative w-full max-w-lg">
        {/* Brand */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ui-primary"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ui-btn text-white">
              <LockKeyhole className="h-5 w-5" />
            </span>
            Trustora<span className="text-ui-brand">Bank</span>
          </Link>
          <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-ui-muted">
            Secure Banking Experience
          </p>
        </div>

        {/* Main card */}
        <div className="rounded-3xl border border-ui-border bg-ui-card p-8 text-center shadow-[0_20px_60px_-20px_rgba(17,45,78,0.18)] sm:p-10">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-ui-info-bg text-ui-info-fg ring-8 ring-ui-page-alt">
            <ShieldAlert className="h-10 w-10" strokeWidth={1.7} />
          </div>

          <span className="inline-flex items-center rounded-full border border-ui-error-border bg-ui-error-bg px-3 py-1 text-xs font-semibold tracking-wide text-ui-error-fg">
            ERROR 403 · ACCESS RESTRICTED
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-ui-primary sm:text-4xl">
            Access Denied
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-ui-muted">
            Sorry, you don&apos;t have permission to access this page. Your account
            may not have the required access level. Please sign in with an
            authorized account.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3F72AF] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#3F72AF]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-ui-btn hover:shadow-lg"
            >
              <LockKeyhole className="h-4 w-4" />
              Sign in with another account
            </Link>

            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-ui-border bg-ui-card px-5 py-3.5 text-sm font-semibold text-ui-primary transition-all duration-200 hover:border-ui-brand hover:bg-ui-elevated"
            >
              <Home className="h-4 w-4" />
              Back to Homepage
              <ArrowLeft className="ml-auto h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 border-t border-ui-border-subtle pt-5">
            <p className="text-xs leading-5 text-ui-ink-subtle">
              If you believe this is a mistake, please contact your bank
              administrator for assistance.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs font-medium text-ui-ink-subtle">
          © 2026 Trustora Bank. Secure banking, built on trust.
        </p>
      </div>
    </main>
  );
}