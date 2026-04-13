import { useState } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Scale, Menu, X } from "lucide-react";
import { NAV_ITEMS, SITE_NAME } from "../utils/constants";

export default function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-[1001] glass-nav border-b border-gold-400/10">
      <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2.5 group">
          <Scale className="w-5 h-5 text-gold-400 group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-display text-cream text-base font-bold tracking-widest uppercase">
            {SITE_NAME}
          </span>
        </NavLink>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `relative flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-mono transition-colors ${
                  isActive
                    ? "text-gold-400"
                    : "text-cream/40 hover:text-cream/80 hover:bg-white/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                  {/* Active underline */}
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-lg bg-gold-400/10 border border-gold-400/20"
                      // Add this to prevent it from inheriting parent transitions
                      // that might be causing it to fly in from odd angles
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                        // Ensure layout changes are handled smoothly
                        layout: { duration: 0.2 },
                      }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden p-2 text-cream/50 hover:text-cream transition-colors"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer — also glassmorphism */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden border-t border-gold-400/10 overflow-hidden glass-nav"
          >
            <div className="px-6 py-4 grid grid-cols-2 gap-2">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-mono transition-colors ${
                      isActive
                        ? "text-gold-400 bg-gold-400/10 border border-gold-400/20"
                        : "text-cream/50 hover:text-cream hover:bg-white/5 border border-transparent"
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
