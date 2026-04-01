// components/Navbar.jsx
import { useContext, useEffect, useRef, useState } from "react";
import { FaBars, FaTelegram, FaTimes, FaWhatsapp } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { PiChatsCircle } from "react-icons/pi";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { userContext } from "../App";

const SocialIcons = () => (
  <div className="flex gap-2 md:gap-3">
    <a
      href="https://twitter.com/Ammarbin21?t=Xlc4eMLLyORnpG6JWf2_uA"
      target="_blank"
      rel="noreferrer"
      className="hover:scale-110 transition"
      aria-label="X (Twitter)"
    >
      <FaXTwitter className="w-4 h-4 md:w-5 md:h-5" />
    </a>
    <a
      href="https://wa.me/8801540531414"
      target="_blank"
      rel="noreferrer"
      className="hover:scale-110 transition"
      aria-label="Whatsapp"
    >
      <FaWhatsapp className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
    </a>
    <a
      href="https://t.me/Ammarulhoque"
      target="_blank"
      rel="noreferrer"
      className="hover:scale-110 transition"
      aria-label="Telegram"
    >
      <FaTelegram className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
    </a>
    <a
      href="https://hushup.app/ammar1758"
      target="_blank"
      rel="noreferrer"
      className="hover:scale-110 transition"
      aria-label="Telegram"
    >
      <PiChatsCircle className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
    </a>
  </div>
);

const languages = [
  { code: "bn", label: "বাংলা" }, // Bangla
  { code: "en", label: "English" }, // English
  { code: "ar", label: "العربية" }, // Arabic
];

const LanguageSelector = ({ current, onChange, className = "" }) => {
  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      {languages.map((l) => (
        <button
          key={l.code}
          onClick={() => onChange(l.code)}
          className={`px-2 py-1 rounded-md text-sm font-medium transition active:scale-[0.98] whitespace-nowrap ${
            current === l.code
              ? "bg-green-600 text-white"
              : "text-gray-700 hover:bg-gray-100"
          }`}
          aria-pressed={current === l.code}
          aria-label={`Set language to ${l.label}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
};

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Accept either context shapes: array [language, setLanguage] or object { language, setLanguage }
  const ctx = useContext(userContext);
  let ctxLanguageValue = undefined;
  let ctxSetLanguage = undefined;

  if (Array.isArray(ctx)) {
    // [language, setLanguage]
    ctxLanguageValue = ctx[0];
    ctxSetLanguage = ctx[1];
  } else if (ctx && typeof ctx === "object") {
    ctxLanguageValue = ctx.language;
    ctxSetLanguage = ctx.setLanguage;
  }

  // ----- LANGUAGE: read from context -----
  // Normalize to a short code and a key for the texts object
  const normalizeLang = (val) => {
    if (!val) return { code: "en", key: "English" };
    const v = String(val).toLowerCase();
    if (v === "bn" || v === "bangla" || v === "bengali" || v === "বাংলা")
      return { code: "bn", key: "Bangla" };
    if (v === "ar" || v === "arabic" || v === "العربية")
      return { code: "ar", key: "Arabic" };
    return { code: "en", key: "English" };
  };

  // derive initial language from context || localStorage || 'en'
  const initialLangFromStorage = (() => {
    try {
      const stored = localStorage.getItem("language");
      return stored ?? undefined;
    } catch (e) {
      return undefined;
    }
  })();

  // Use a local piece of state so we can respond to both context changes and storage events
  const [effectiveLang, setEffectiveLang] = useState(
    () => ctxLanguageValue ?? initialLangFromStorage ?? "en"
  );

  // update effectiveLang when context changes
  useEffect(() => {
    const newVal = ctxLanguageValue ?? localStorage.getItem("language") ?? "en";
    if (newVal !== effectiveLang) {
      setEffectiveLang(newVal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxLanguageValue]);

  // listen for storage events (other tabs)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "language") {
        const newVal = e.newValue ?? "en";
        setEffectiveLang(newVal);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // ensure localStorage is synced to context (if context exists)
  useEffect(() => {
    try {
      const toWrite = ctxLanguageValue ?? effectiveLang ?? "en";
      const prev = localStorage.getItem("language");
      if (prev !== toWrite) {
        localStorage.setItem("language", toWrite);
      }
    } catch (e) {
      // ignore storage errors
    }
  }, [ctxLanguageValue, effectiveLang]);

  const { code: languageCode, key: languageKey } = normalizeLang(effectiveLang);

  const menuRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Close menu on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  // unified language setter: updates local state, localStorage, and context setter (if available)
  const setLanguageEffective = (code) => {
    // update localStorage (so other tabs receive a storage event)
    try {
      const prev = localStorage.getItem("language");
      localStorage.setItem("language", code);
      console.log(`[Navbar] localStorage.setItem language: ${prev} -> ${code}`);
    } catch (e) {
      console.warn("[Navbar] localStorage.setItem failed", e);
    }

    // update local UI immediately
    setEffectiveLang(code);

    // also call context setter if provided (two-way)
    if (typeof ctxSetLanguage === "function") {
      try {
        ctxSetLanguage(code);
        console.log(
          "[Navbar] called context setter (ctxSetLanguage) with:",
          code
        );
      } catch (e) {
        console.warn("[Navbar] ctxSetLanguage call failed", e);
      }
    } else {
      console.log(
        "[Navbar] context setter not available, only localStorage changed"
      );
    }

    // close menu on mobile after choosing a language
    setIsMenuOpen(false);

    // Wait a little to allow App's useEffect to run and log the new language,
    // then refresh the page so the whole site loads using the new language.
    // The small timeout (200ms) gives React time to propagate the change.
    setTimeout(() => {
      console.log("[Navbar] reloading page to apply language:", code);
      window.location.reload();
    }, 200);
  };

  // Multilingual text content
  const texts = {
    Bangla: {
      home: "হোম",
      programs: "প্রোগ্রাম",
      lectures: "লেকচার",
      books: "বই",
      articles: "লেখা",
      menu: "মেনু",
      contactUs: "যোগাযোগ করুন",
      subscribe: "সাবস্ক্রাইব করুন",
      followUs: "সোশ্যাল মিডিয়ায় ফলো করুন",
      watchLectures: "ইউটিউবে লেকচার দেখুন",
      visitChannel: "আমাদের ইউটিউব চ্যানেলে সব ভিডিও লেকচার এবং বক্তব্য দেখুন",
      goToChannel: "ইউটিউব চ্যানেলে যান",
    },
    English: {
      home: "HOME",
      programs: "PROGRAMS",
      lectures: "LECTURES",
      books: "BOOKS",
      articles: "ARTICLES",
      menu: "Menu",
      contactUs: "Contact Us",
      subscribe: "Subscribe",
      followUs: "Follow us on social media",
      watchLectures: "Watch Lectures on YouTube",
      visitChannel:
        "Visit our YouTube channel for all video lectures and talks",
      goToChannel: "Go to YouTube Channel",
    },
    Arabic: {
      home: "الرئيسية",
      programs: "البرامج",
      lectures: "المحاضرات",
      books: "الكتب",
      articles: "المقالات",
      menu: "القائمة",
      contactUs: "اتصل بنا",
      subscribe: "اشترك",
      followUs: "تابعنا على وسائل التواصل الاجتماعي",
      watchLectures: "شاهد المحاضرات على يوتيوب",
      visitChannel:
        "قم بزيارة قناتنا على يوتيوب لمشاهدة جميع محاضرات الفيديو والمحادثات",
      goToChannel: "انتقل إلى قناة يوتيوب",
    },
  };

  const t = texts[languageKey] || texts.English;

  // Navigation links with multilingual labels
  const navLinks = [
    { to: "/", label: t.home },
    { to: "/programs", label: t.programs },
    {
      type: "external",
      url: "https://www.youtube.com/@ammarulhoqueofficial?si=hRCGe4JDWWhY4GvH",
      label: t.lectures,
    },
    { to: "/books", label: t.books },
    { to: "/articles", label: t.articles },
  ];

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden lg:block relative w-full">
        <div
          className="relative h-[120px] md:h-[140px] w-full"
          style={{
            backgroundImage:
              "url('https://ahmadalsayed.net/homepage/navPattern.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Top Social Icons */}
          <div className="absolute top-4 right-4 md:top-6 md:right-10 flex items-center gap-4">
            <SocialIcons />
            {/* Language selector on desktop (right) */}
            <LanguageSelector
              current={languageCode}
              onChange={setLanguageEffective}
            />
          </div>

          {/* Navigation Bar */}
          <div className="absolute bottom-0 left-0 right-0">
            <div className="bg-[#eef5d8] h-[80px] md:h-[90px] flex items-center justify-between px-4 md:px-8">
              {/* Logo - Left */}
              <NavLink to="/" className="flex-shrink-0">
                <div className="flex items-center">
                  <div
                    className="h-12 md:h-16 lg:h-20 flex items-center"
                    style={{
                      fontFamily:
                        "'Dancing Script', 'Great Vibes', cursive, serif",
                      color: "#63BA6F",
                      fontWeight: "bold",
                      fontSize: "clamp(0.5rem, 2vw, 1.5rem)",
                      letterSpacing: "0.5px",
                      textShadow: "1px 1px 2px rgba(0,0,0,0.1)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Ammarul Hoque
                  </div>
                </div>
              </NavLink>

              {/* Navigation Links */}
              <nav className="flex-1 flex justify-center">
                <div className="flex flex-wrap justify-center gap-3 md:gap-4 lg:gap-6 max-w-4xl">
                  {navLinks.map((link) => {
                    if (link.type === "external") {
                      return (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => window.open(link.url, "_blank")}
                          className="px-2 py-1 text-xs md:text-sm font-medium text-gray-700 hover:text-green-600 transition-colors cursor-pointer flex items-center gap-1"
                        >
                          {link.label}
                        </a>
                      );
                    }
                    return (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        className={({ isActive }) =>
                          `px-2 py-1 text-xs md:text-sm font-medium hover:text-green-600 transition-colors ${
                            isActive
                              ? "text-green-600 border-b-2 border-green-600"
                              : "text-gray-700"
                          }`
                        }
                      >
                        {link.label}
                      </NavLink>
                    );
                  })}
                </div>
              </nav>

              {/* Spacer for balance */}
              <div className="w-12 md:w-16 lg:w-20 flex-shrink-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden" ref={menuRef}>
        {/* Top Bar */}
        <div className="bg-[#eef5d8] px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-50">
          {/* Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition z-50 relative"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <FaTimes className="w-6 h-6 text-gray-700" />
            ) : (
              <FaBars className="w-6 h-6 text-gray-700" />
            )}
          </button>

          {/* Logo */}
          <NavLink to="/" className="flex-shrink-0">
            <div className="flex items-center">
              <div
                className="h-8 md:h-12 lg:h-16 flex items-center"
                style={{
                  fontFamily: "'Dancing Script', 'Great Vibes', cursive, serif",
                  color: "#63BA6F",
                  fontWeight: "bold",
                  fontSize: "clamp(0.7rem, 1.8vw, 1.3rem)",
                  letterSpacing: "0.5px",
                  textShadow: "1px 1px 2px rgba(0,0,0,0.1)",
                  whiteSpace: "nowrap",
                }}
              >
                Ammarul Hoque
              </div>
            </div>
          </NavLink>

          {/* Social Icons + Mobile Language */}
          <div className="flex items-center gap-3">
            <SocialIcons />
            <div className="hidden sm:block">
              <LanguageSelector
                current={languageCode}
                onChange={setLanguageEffective}
                className=""
              />
            </div>
          </div>
        </div>

        {/* Mobile Menu - Fast Opening/Closing */}
        <div
          className={`fixed inset-0 bg-black transition-opacity duration-200 ease-in-out z-40 ${
            isMenuOpen ? "opacity-50 visible" : "opacity-0 invisible"
          }`}
          onClick={() => setIsMenuOpen(false)}
        />

        {/* Mobile Menu Content */}
        <div
          className={`fixed top-0 left-0 w-full max-w-xs h-full bg-white shadow-xl transform transition-transform duration-200 ease-in-out z-50 ${
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Menu Header */}
          <div className="flex items-center justify-between p-4 border-b bg-[#eef5d8]">
            <h2 className="text-lg font-bold text-gray-800">{t.menu}</h2>
            <div className="flex items-center gap-3">
              <LanguageSelector
                current={languageCode}
                onChange={setLanguageEffective}
                className=""
              />
              <button
                onClick={() => setIsMenuOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100"
                aria-label="Close menu"
              >
                <FaTimes className="w-5 h-5 text-gray-700" />
              </button>
            </div>
          </div>

          {/* Menu Items */}
          <div className="h-[calc(100vh-80px)] overflow-y-auto">
            <div className="p-4">
              {navLinks.map((link) => {
                if (link.type === "external") {
                  return (
                    <button
                      key={link.label}
                      onClick={() => window.open(link.url, "_blank")}
                      className="block w-full text-left py-4 px-3 border-b border-gray-100 text-base font-medium hover:bg-green-50 hover:text-green-600 transition-all active:scale-[0.98] text-gray-700 flex items-center justify-between"
                    >
                      <span>{link.label}</span>
                    </button>
                  );
                }

                return (
                  <button
                    key={link.to}
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate(link.to);
                    }}
                    className={`block w-full text-left py-4 px-3 border-b border-gray-100 text-base font-medium hover:bg-green-50 hover:text-green-600 transition-all active:scale-[0.98] ${
                      window.location.pathname === link.to
                        ? "text-green-600 bg-green-50"
                        : "text-gray-700"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>

            {/* YouTube Channel Direct Link */}
            <div className="p-4 border-t border-green-100">
              <div className="bg-red-50 rounded-lg p-4">
                <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                  {t.watchLectures}
                </h3>
                <p className="text-sm text-gray-600 mb-3">{t.visitChannel}</p>
                <button
                  onClick={() =>
                    window.open(
                      "https://www.youtube.com/@ammarulhoqueofficial?si=hRCGe4JDWWhY4GvH",
                      "_blank"
                    )
                  }
                  className="w-full py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2"
                >
                  {t.goToChannel}
                </button>
              </div>
            </div>

            {/* Mobile Social Icons */}
            <div className="p-6 border-t">
              <p className="text-sm text-gray-500 mb-4">{t.followUs}</p>
              <div className="flex justify-center gap-4">
                <SocialIcons />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="p-4 bg-gray-50">
              <button className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition active:scale-[0.98] mb-3">
                {t.contactUs}
              </button>
              <button className="w-full py-3 border border-green-600 text-green-600 font-semibold rounded-lg hover:bg-green-50 transition active:scale-[0.98]">
                {t.subscribe}
              </button>
            </div>
          </div>
        </div>

        {/* Backdrop Click Handler */}
        {isMenuOpen && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsMenuOpen(false)}
          />
        )}
      </div>

      {/* Prevent body scroll when menu is open */}
      <style jsx="true">{`
        body {
          overflow: ${isMenuOpen ? "hidden" : "auto"};
        }
      `}</style>
    </>
  );
}
