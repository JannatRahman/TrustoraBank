
"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  Landmark,
} from "lucide-react";
import { useSession, authClient } from "@/lib/auth-client";
import ThemeToggle from "@/components/theme/ThemeToggle";

const navLinks = [
  { name: "Home", href: "/", id: "home" },
  { name: "Services", href: "/services", id: "services" },
  { name: "Loans", href: "/loans", id: "loans" },
  { name: "Security", href: "/security", id: "security" },
  { name: "About", href: "/about", id: "about" },
  { name: "Contact", href: "/contact", id: "contact" },
];


const sectionIds = [
  "about",
  "services",
  "loans",
  "security",
  "contact",
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const { data: session, isPending } = useSession();
  const user = session?.user;

  const router = useRouter();
  const pathname = usePathname();

  // Role-based dashboard destination
  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "banking-staff"
        ? "/dashboard/bankStaff"
        : "/dashboard/customer";

  // Close mobile menu after route navigation
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // Track navbar scroll appearance
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Detect the currently visible homepage section
  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const updateActiveSection = () => {
      const scrollPosition = window.scrollY;
      const activationPoint = 150;

      // Home is active near the top of the homepage
      if (scrollPosition < 120) {
        setActiveSection("home");
        return;
      }

      // Keep Contact active at the bottom of the page
      const isAtBottom =
        window.innerHeight + scrollPosition >=
        document.documentElement.scrollHeight - 5;

      if (isAtBottom && document.getElementById("contact")) {
        setActiveSection("contact");
        return;
      }

      const visibleSections = sectionIds
        .map((id) => {
          const element = document.getElementById(id);

          if (!element) return null;

          const rect = element.getBoundingClientRect();

          return {
            id,
            top: rect.top,
            bottom: rect.bottom,
          };
        })
        .filter(
          (
            section,
          ): section is {
            id: string;
            top: number;
            bottom: number;
          } => section !== null,
        );

      // Find the section currently crossing the activation point
      const currentSection = visibleSections.find(
        (section) =>
          section.top <= activationPoint &&
          section.bottom > activationPoint,
      );

      if (currentSection) {
        setActiveSection(currentSection.id);
        return;
      }

      // If between sections, select the nearest upcoming section
      const upcomingSections = visibleSections.filter(
        (section) => section.top > activationPoint,
      );

      if (upcomingSections.length > 0) {
        const nearestSection = upcomingSections.reduce((closest, section) =>
          section.top < closest.top ? section : closest,
        );

        setActiveSection(nearestSection.id);
      }
    };

    updateActiveSection();

    window.addEventListener("scroll", updateActiveSection, {
      passive: true,
    });

    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [pathname]);

  // Escape key closes mobile menu
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  // Sign out
  const handleSignOut = async () => {
    closeMenu();

    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  // Active navigation link
  const isActiveLink = (href: string, id: string) => {
    if (pathname === "/" && id === "home" && activeSection === "home") return true;
    if (pathname === "/" && activeSection === id) return true;
    if (pathname === href) return true;
    return false;
  };


  return (
    <>
      {/* NAVBAR */}
      <header
        className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${isScrolled
            ? "border-ui-border bg-ui-glass shadow-sm backdrop-blur-xl"
            : "border-ui-border-subtle bg-ui-card"
          }`}
      >
        <nav
          className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 xl:px-10"
          aria-label="Main navigation"
        >
          {/* LOGO */}
          <NextLink
            href="/"
            className="flex shrink-0 items-center gap-3 no-underline"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ui-btn text-ui-btn-fg shadow-sm">
              <Landmark size={22} strokeWidth={1.8} />
            </div>

            <div className="flex flex-col">
              <span className="text-[19px] font-bold leading-tight tracking-tight text-ui-primary">
                Trustora
              </span>

              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[3px] text-ui-muted">
                Bank
              </span>
            </div>
          </NextLink>

          {/* DESKTOP NAVIGATION */}
          <ul className="hidden items-center gap-2 xl:flex">
            {navLinks.map((link) => {
              const isActive = isActiveLink(link.href, link.id);

              return (
                <li key={link.name}>
                  <NextLink
                    href={link.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`group relative flex items-center px-3 py-3 text-[13px] font-semibold no-underline transition-colors duration-300 after:absolute after:bottom-1 after:left-3 after:right-3 after:h-[2px] after:origin-center after:rounded-full after:bg-ui-brand after:transition-transform after:duration-300 after:content-[''] ${isActive
                        ? "text-ui-brand-strong after:scale-x-100"
                        : "text-ui-muted after:scale-x-0 hover:text-ui-brand-strong hover:after:scale-x-100"
                      }`}
                  >
                    {link.name}
                  </NextLink>
                </li>
              );
            })}
          </ul>


          {/* DESKTOP AUTH ACTIONS */}
          <div className="hidden shrink-0 items-center gap-3 xl:flex">
            {isPending ? (
              <div className="h-9 w-36 animate-pulse rounded-full bg-ui-subtle" />
            ) : user ? (
              <>
                {user.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-8 w-8 rounded-full border border-ui-border object-cover"
                  />
                )}
                <span className="hidden max-w-32 truncate text-sm font-medium text-ui-secondary 2xl:block">
                  Welcome, {user.name || "User"}
                </span>

                {dashboardHref && (
                  <NextLink
                    href={dashboardHref}
                    className="flex items-center gap-2 rounded-full border border-ui-border bg-ui-card px-4 py-2.5 text-[13px] font-semibold text-ui-primary no-underline transition-all hover:border-ui-brand hover:bg-ui-elevated hover:text-ui-brand-strong"
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </NextLink>
                )}

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-ui-btn px-4 py-2.5 text-[13px] font-semibold text-ui-btn-fg transition-all hover:bg-ui-btn-hover"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <NextLink
                  href="/login"
                  className="rounded-full px-4 py-2.5 text-[13px] font-semibold text-ui-primary no-underline transition-colors hover:bg-ui-subtle"
                >
                  Login
                </NextLink>

                <NextLink
                  href="/register"
                  className="rounded-full bg-ui-btn px-5 py-2.5 text-[13px] font-semibold text-ui-btn-fg no-underline shadow-sm transition-all hover:bg-ui-btn-hover hover:shadow-md"
                >
                  Open an Account
                </NextLink>
              </>
            )}

            <ThemeToggle />
          </div>

          {/* MOBILE / TABLET MENU BUTTON */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-ui-border bg-ui-card text-ui-primary transition-colors hover:bg-ui-subtle xl:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
      </header>

      {/* MOBILE BACKDROP */}
      <button
        type="button"
        onClick={closeMenu}
        tabIndex={isMenuOpen ? 0 : -1}
        aria-label="Close navigation menu"
        className={`fixed inset-0 z-[60] cursor-pointer bg-ui-backdrop backdrop-blur-[2px] transition-opacity duration-300 xl:hidden ${isMenuOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
          }`}
      />

      {/* MOBILE / TABLET DRAWER */}
      <aside
        id="mobile-menu"
        className={`fixed right-0 top-0 z-[70] flex h-dvh w-[88%] max-w-[390px] flex-col bg-ui-card text-ui-primary shadow-2xl transition-transform duration-300 ease-in-out xl:hidden ${isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        aria-label="Mobile navigation"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        {/* DRAWER HEADER */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-ui-border-subtle px-6">
          <NextLink
            href="/"
            onClick={closeMenu}
            className="flex items-center gap-3 no-underline"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ui-btn text-ui-btn-fg">
              <Landmark size={21} />
            </div>

            <div>
              <p className="text-base font-bold text-ui-primary">
                Trustora Bank
              </p>
              <p className="text-[9px] font-semibold tracking-[2px] text-ui-muted">
                BANKING WITH CONFIDENCE
              </p>
            </div>
          </NextLink>

          <button
            type="button"
            onClick={closeMenu}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-ui-muted transition-colors hover:bg-ui-subtle hover:text-ui-primary"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* DRAWER CONTENT */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-ui-ink-subtle">
            Explore Trustora
          </p>

          {/* NAVIGATION LINKS */}
          <ul className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const isActive = isActiveLink(link.href, link.id);

              return (
                <li key={link.name}>
                  <NextLink
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={isActive ? "location" : undefined}
                    className={`flex items-center rounded-xl border-l-[3px] px-4 py-3.5 text-sm font-semibold no-underline transition-all duration-200 ${isActive
                        ? "border-ui-brand bg-ui-elevated text-ui-brand-strong"
                        : "border-transparent text-ui-secondary hover:bg-ui-subtle hover:text-ui-primary"
                      }`}
                  >
                    {link.name}
                  </NextLink>
                </li>
              );
            })}
          </ul>


          {/* AUTHENTICATION ACTIONS */}
          <div className="mt-8 border-t border-ui-border-subtle pt-7">
            {isPending ? (
              <div className="h-12 w-full animate-pulse rounded-xl bg-ui-subtle" />
            ) : user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 rounded-xl border border-ui-border-subtle bg-ui-subtle p-4">
                  {user.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="h-10 w-10 shrink-0 rounded-full border border-ui-border object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ui-muted">
                      Signed in as
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-ui-primary">
                      {user.name || "User"}
                    </p>
                  </div>
                </div>

                {dashboardHref && (
                  <NextLink
                    href={dashboardHref}
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-xl border border-ui-border bg-ui-card px-5 py-3.5 text-sm font-semibold text-ui-primary no-underline transition-colors hover:bg-ui-elevated"
                  >
                    <LayoutDashboard size={17} />
                    Go to Dashboard
                  </NextLink>
                )}

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-ui-btn px-5 py-3.5 text-sm font-semibold text-ui-btn-fg transition-colors hover:bg-ui-btn-hover"
                >
                  <LogOut size={17} />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <NextLink
                  href="/login"
                  onClick={closeMenu}
                  className="flex justify-center rounded-xl border border-ui-border bg-ui-card px-5 py-3.5 text-sm font-semibold text-ui-primary no-underline transition-colors hover:bg-ui-subtle"
                >
                  Login
                </NextLink>

                <NextLink
                  href="/register"
                  onClick={closeMenu}
                  className="flex justify-center rounded-xl bg-ui-btn px-5 py-3.5 text-sm font-semibold text-ui-btn-fg no-underline transition-colors hover:bg-ui-btn-hover"
                >
                  Open an Account
                </NextLink>
              </div>
            )}
          </div>
        </div>

        {/* DRAWER FOOTER */}
        <div className="flex items-center justify-between border-t border-ui-border-subtle px-6 py-5">
          <p className="text-xs text-ui-muted">
            © 2026 Trustora Bank
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-ui-muted">Theme:</span>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}

export default Navbar;
