import { useState } from "react";
import { Link, useMatch, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard } from "lucide-react";
import { Logo } from "./Logo";
import { BackButton } from "./BackButton";
import { t } from "@/i18n";
import { homeForRoles, useAuth, useRoles } from "@/lib/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: t("nav.home"), count: "01" },
  { to: "/moniteurs", label: t("nav.instructors"), count: "02" },
  { to: "/comment-ca-marche", label: t("nav.how"), count: "03" },
  { to: "/a-propos", label: t("nav.about"), count: "04" },
  { to: "/contact", label: t("nav.contact"), count: "05" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { data: roles } = useRoles();
  const navigate = useNavigate();
  const homeMatch = useMatch({ from: "/", shouldThrow: false });
  const isHome = Boolean(homeMatch);
  const spaceTarget = roles && roles.length > 0 ? homeForRoles(roles) : "/espace";

  function openSpace() {
    setOpen(false);
    navigate({ to: spaceTarget });
  }

  return (
    <>
      <header className="kao-header">
        <div className="flex items-center gap-2.5">
          {!isHome && <BackButton fallbackTo="/" iconOnly />}
          <Logo />
        </div>

        <nav aria-label="Navigation principale" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="kao-nav-link inline-flex min-h-[44px] items-center"
              activeProps={{ className: "active" }}
            >
              {n.label}
            </Link>
          ))}
          <a href="/#avis" className="kao-nav-link inline-flex min-h-[44px] items-center">
            Avis
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 lg:flex">
            {user ? (
              <button type="button" onClick={openSpace} className="kao-bag-btn">
                <LayoutDashboard className="size-3.5" />
                [ {t("nav.space")} ]
              </button>
            ) : (
              <>
                <Link to="/auth" className="kao-nav-link inline-flex min-h-[44px] items-center px-1">
                  {t("nav.login")}
                </Link>
                <Link
                  to="/inscription"
                  search={{ type: "moniteur" }}
                  className="kao-bag-btn"
                >
                  [ {t("cta.partner")} ]
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="flex size-11 cursor-pointer flex-col items-center justify-center gap-1.5 border border-[#16130F]/18 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
          >
            <span
              className={cn(
                "block h-[2px] w-5 bg-[#16130F] transition-transform duration-300",
                open && "translate-y-[4px] rotate-45",
              )}
            />
            <span
              className={cn(
                "block h-[2px] w-5 bg-[#16130F] transition-transform duration-300",
                open && "-translate-y-[4px] -rotate-45",
              )}
            />
          </button>
        </div>
      </header>

      {/* OVELLE Sliding Mobile Overlay Drawer */}
      <div
        className={cn(
          "fixed inset-0 top-[80px] z-50 bg-[#16130F]/45 backdrop-blur-md transition-opacity duration-300 lg:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setOpen(false)}
      >
        <div
          className={cn(
            "max-h-[calc(100vh-80px)] overflow-y-auto border-b-2 border-[#16130F] bg-[#F2ECE1] px-6 pb-8 pt-6 shadow-elevated transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            open ? "translate-y-0" : "-translate-y-full",
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-[#16130F]/12 pb-3">
            <span className="kao-mono text-[#54504A]">[ PERMICONDUIT · TUNISIE ]</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="kao-mono min-h-[44px] cursor-pointer px-2 text-[#16130F]"
            >
              [ ✕ ]
            </button>
          </div>

          <nav aria-label="Navigation mobile" className="mt-2 flex flex-col">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="flex min-h-[54px] items-center justify-between border-b border-[#16130F]/12 font-display text-xl font-extrabold uppercase tracking-[-0.01em] text-[#16130F] transition-all hover:pl-1.5 hover:text-[#6E5A35]"
              >
                <span>{n.label}</span>
                <span className="kao-mono text-[#54504A]">[ {n.count} ]</span>
              </Link>
            ))}
            <a
              href="/#avis"
              onClick={() => setOpen(false)}
              className="flex min-h-[54px] items-center justify-between border-b border-[#16130F]/12 font-display text-xl font-extrabold uppercase tracking-[-0.01em] text-[#16130F] transition-all hover:pl-1.5 hover:text-[#6E5A35]"
            >
              <span>Avis</span>
              <span className="kao-mono text-[#54504A]">[ 06 ]</span>
            </a>
          </nav>

          <div className="mt-6 grid gap-2.5">
            {user ? (
              <button type="button" className="kao-solid-btn w-full" onClick={openSpace}>
                <LayoutDashboard className="size-4" />
                [ {t("nav.space")} ]
              </button>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setOpen(false)}
                  className="kao-solid-btn w-full"
                >
                  [ {t("nav.login")} ]
                </Link>
                <Link
                  to="/inscription"
                  search={{ type: "moniteur" }}
                  onClick={() => setOpen(false)}
                  className="kao-outline-btn w-full"
                >
                  [ {t("cta.partner")} ]
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
