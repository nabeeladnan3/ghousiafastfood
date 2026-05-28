import { useState, useEffect } from "react";
import { ShoppingCart, Menu, X, LogOut, User, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import logoImg from "../assets/images/ghousia_logo_1779643786466.png";

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  user: any;
  onLogout: () => void;
  onOpenAuth: () => void;
  activeSection: string;
  setActiveSection: (sec: string) => void;
  onOpenAdmin: () => void;
  isAdmin: boolean;
}

export default function Header({
  cartCount,
  onOpenCart,
  user,
  onLogout,
  onOpenAuth,
  activeSection,
  setActiveSection,
  onOpenAdmin,
  isAdmin
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", id: "home" },
    { name: "About Us", id: "about" },
    { name: "Menu", id: "menu" },
    { name: "Deals", id: "deals" },
    { name: "Gallery", id: "gallery" },
    { name: "Reviews", id: "reviews" },
    { name: "Contact", id: "contact" }
  ];

  const handleLinkClick = (id: string) => {
    setIsMobileMenuOpen(false);
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header
      id="app-header"
      className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-black/95 backdrop-blur-md py-3 border-b border-brand-red/20 shadow-crimson-glowing"
          : "bg-gradient-to-b from-black/80 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo and Name */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleLinkClick("home")}>
          <img
            src={logoImg}
            alt="New Ghousia"
            className="w-11 h-11 rounded-full object-cover bg-zinc-950 border border-brand-red/30 p-0.5 shadow transition-transform duration-300 hover:scale-105 active:scale-95"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="font-display font-black text-lg tracking-tight leading-none text-white">
              NEW GHOUSIA
            </h1>
            <span className="text-[10px] uppercase font-bold tracking-widest text-brand-red block leading-none">
              Fast Food
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`text-sm font-medium transition-colors hover:text-brand-red cursor-pointer ${
                activeSection === link.id ? "text-brand-red font-bold" : "text-gray-300"
              }`}
            >
              {link.name}
              {activeSection === link.id && (
                <motion.div
                  layoutId="activeIndicator"
                  className="h-0.5 bg-brand-red mt-0.5 rounded-full"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Action Widgets */}
        <div className="flex items-center gap-3">
          {/* Admin panel quick link */}
          {isAdmin && (
            <button
              id="admin-dashboard-btn"
              onClick={onOpenAdmin}
              className="bg-zinc-800 text-brand-red hover:bg-zinc-700 p-2 sm:px-3 sm:py-1.5 rounded-full flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-all border border-brand-red/40"
              title="Admin Panel"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}

          {/* User authentication triggers */}
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-xs text-gray-300 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full">
                Hi, <strong className="text-white">{user.name.split(" ")[0]}</strong>
              </span>
              <button
                id="logout-btn"
                onClick={onLogout}
                className="bg-zinc-950 border border-zinc-800 hover:border-brand-red text-gray-400 hover:text-white p-2 rounded-full transition-all"
                title="Logout"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            <button
              id="login-trigger-btn"
              onClick={onOpenAuth}
              className="bg-zinc-900 hover:bg-zinc-800 text-white hover:text-brand-red p-2 sm:px-4 sm:py-1.5 rounded-full text-xs font-semibold tracking-wider transition-all border border-zinc-800 flex items-center gap-1.5"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          {/* Dynamic Cart Button */}
          <button
            id="cart-trigger-btn"
            onClick={onOpenCart}
            className="relative bg-brand-red hover:bg-brand-red-hover text-white p-2.5 rounded-full shadow-md transition-all ease-out hover:scale-105"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-yellow-500 text-black text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile hamburger menu */}
          <button
            id="mobile-nav-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-gray-300 hover:text-white transition-all bg-zinc-900 rounded-lg"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer panel with overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-72 bg-zinc-950 border-l border-zinc-800 z-50 p-6 flex flex-col justify-between lg:hidden shadow-crimson-heavy"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    <img
                      src={logoImg}
                      alt="New Ghousia"
                      className="w-9 h-9 rounded-full object-cover bg-zinc-950 border border-brand-red/30 p-0.5"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h2 className="font-display font-bold text-sm tracking-tight text-white leading-none">
                        NEW GHOUSIA
                      </h2>
                      <span className="text-[9px] uppercase font-semibold text-brand-red">Fast Food</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1.5 text-gray-400 hover:text-white rounded-md bg-zinc-900"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-4 mt-8">
                  {navLinks.map((link) => (
                    <button
                      key={link.id}
                      onClick={() => handleLinkClick(link.id)}
                      className={`text-left py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        activeSection === link.id
                          ? "bg-brand-red/10 text-brand-red border-l-4 border-brand-red"
                          : "text-gray-400 hover:bg-zinc-900 hover:text-white"
                      }`}
                    >
                      {link.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-zinc-900 pt-6">
                {user && (
                  <div className="mb-4 p-3 bg-zinc-900 rounded-lg flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 text-brand-red flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-white text-xs font-bold leading-none">{user.name}</p>
                      <p className="text-gray-500 text-[10px] mt-0.5">{user.email}</p>
                    </div>
                  </div>
                )}
                {user ? (
                  <button
                    onClick={() => {
                      onLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full bg-zinc-900 rounded-lg py-2.5 text-xs font-bold text-center text-gray-300 hover:text-white hover:bg-brand-red transition-all flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Log Out
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onOpenAuth();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full bg-brand-red rounded-lg py-2.5 text-xs font-bold text-center text-white hover:bg-brand-red-hover transition-all flex items-center justify-center gap-2"
                  >
                    <User className="w-4 h-4" /> Sign In Here
                  </button>
                )}
                <p className="text-center text-[10px] text-gray-600 mt-6">
                  Order Now: 03432969639
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
