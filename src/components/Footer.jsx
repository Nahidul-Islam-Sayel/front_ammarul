import { useContext } from "react";
import {
  FaFacebook,
  FaTelegram,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { IoMdMail } from "react-icons/io";
import { TbLetterC } from "react-icons/tb";
import { NavLink } from "react-router-dom";
import { userContext } from "../App";

export default function Footer() {
  // Get language from context
  const ctx = useContext(userContext);
  let ctxLanguageValue = undefined;

  if (Array.isArray(ctx)) {
    ctxLanguageValue = ctx[0];
  } else if (ctx && typeof ctx === "object") {
    ctxLanguageValue = ctx.language;
  }

  // Normalize language
  const normalizeLang = (val) => {
    if (!val) return { code: "en", key: "English" };
    const v = String(val).toLowerCase();
    if (v === "bn" || v === "bangla" || v === "bengali" || v === "বাংলা")
      return { code: "bn", key: "Bangla" };
    if (v === "ar" || v === "arabic" || v === "العربية")
      return { code: "ar", key: "Arabic" };
    return { code: "en", key: "English" };
  };

  const effectiveLang =
    ctxLanguageValue ?? localStorage.getItem("language") ?? "en";
  const { key: languageKey } = normalizeLang(effectiveLang);

  // Multilingual text content
  const texts = {
    Bangla: {
      home: "হোম",
      programs: "প্রোগ্রাম",
      lectures: "লেকচার",
      books: "বই",
      articles: "লেখা",
      developedBy: "ডেভেলপ করেছে",
    },
    English: {
      home: "HOME",
      programs: "PROGRAMS",
      lectures: "LECTURES",
      books: "BOOKS",
      articles: "ARTICLES",
      developedBy: "Developed by",
    },
    Arabic: {
      home: "الرئيسية",
      programs: "البرامج",
      lectures: "المحاضرات",
      books: "الكتب",
      articles: "المقالات",
      developedBy: "تم التطوير بواسطة",
    },
  };

  const t = texts[languageKey] || texts.English;

  return (
    <footer
      className="w-full bg-repeat"
      style={{
        backgroundImage:
          "url('https://ahmadalsayed.net/homepage/footerPattern.png')",
        backgroundSize: "200px 200px",
      }}
    >
      {/* Background pattern overlay for better readability */}
      <div className="bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto py-6 sm:py-8 md:py-12 px-4 sm:px-6 lg:px-8">
          {/* White Footer Card */}
          <div className="bg-white rounded-lg sm:rounded-xl shadow-md sm:shadow-lg py-6 sm:py-8 md:py-10 px-4 sm:px-6 lg:px-8 text-center">
            {/* Logo */}
            <div className="flex justify-center mb-4 sm:mb-6">
              <NavLink to="/" className="flex-shrink-0">
                <div className="flex items-center">
                  <div
                    className="h-8 sm:h-10 md:h-12 lg:h-14 xl:h-16 flex items-center"
                    style={{
                      fontFamily:
                        "'Dancing Script', 'Great Vibes', cursive, serif",
                      color: "#63BA6F",
                      fontWeight: "bold",
                      fontSize: "clamp(0.9rem, 3vw, 2rem)",
                      letterSpacing: "0.4px",
                      textShadow: "0.5px 0.5px 1px rgba(0,0,0,0.1)",
                      whiteSpace: "nowrap",
                      lineHeight: "0.9",
                    }}
                  >
                    {/* Mobile: Compact version */}
                    <span className="hidden sm:inline">Ammarul Hoque</span>
                    {/* Mobile: Shorter version */}
                    <span className="sm:hidden text-base font-medium">
                      Ammarul Hoque
                    </span>
                  </div>
                </div>
              </NavLink>
            </div>

            {/* Main Navigation - Responsive with better spacing */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 md:gap-4 lg:gap-6 text-xs sm:text-sm font-medium text-gray-700 mb-6 sm:mb-8">
              <NavLink
                to="/"
                className="px-2 py-1 hover:text-green-600 transition-colors hover:bg-green-50 rounded-md"
              >
                {t.home}
              </NavLink>
              <NavLink
                to="/programs"
                className="px-2 py-1 hover:text-green-600 transition-colors hover:bg-green-50 rounded-md"
              >
                {t.programs}
              </NavLink>
              <a
                href="https://www.youtube.com/@ammarulhoqueofficial?si=hRCGe4JDWWhY4GvH"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1 hover:text-green-600 transition-colors hover:bg-green-50 rounded-md"
              >
                {t.lectures}
              </a>
              <NavLink
                to="/books"
                className="px-2 py-1 hover:text-green-600 transition-colors hover:bg-green-50 rounded-md"
              >
                {t.books}
              </NavLink>
              <NavLink
                to="/articles"
                className="px-2 py-1 hover:text-green-600 transition-colors hover:bg-green-50 rounded-md"
              >
                {t.articles}
              </NavLink>
            </div>

            {/* Social icons - Responsive sizing and spacing */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 md:gap-4 mb-6 sm:mb-8">
              {/* X (Twitter) */}
              <a
                href="https://twitter.com/Ammarbin21?t=Xlc4eMLLyORnpG6JWf2_uA"
                target="_blank"
                rel="noreferrer"
                className="p-2 hover:scale-110 transition-transform duration-200"
                aria-label="X (Twitter)"
              >
                <FaXTwitter className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-gray-700 hover:text-black" />
              </a>

              {/* WhatsApp */}
              <a
                href="https://wa.me/8801540531414"
                target="_blank"
                rel="noreferrer"
                className="p-2 hover:scale-110 transition-transform duration-200"
                aria-label="WhatsApp"
              >
                <FaWhatsapp className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-green-500 hover:text-green-600" />
              </a>

              {/* Telegram */}
              <a
                href="https://t.me/Ammarulhoque"
                target="_blank"
                rel="noreferrer"
                className="p-2 hover:scale-110 transition-transform duration-200"
                aria-label="Telegram"
              >
                <FaTelegram className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-blue-500 hover:text-blue-600" />
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com/@ammarulhoqueofficial?si=hRCGe4JDWWhY4GvH"
                target="_blank"
                rel="noreferrer"
                className="p-2 hover:scale-110 transition-transform duration-200"
                aria-label="YouTube"
              >
                <FaYoutube className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-red-600 hover:text-red-700" />
              </a>

              {/* Facebook */}
              <a
                href="https://facebook.com/share/129gLne2pfj"
                target="_blank"
                rel="noreferrer"
                className="p-2 hover:scale-110 transition-transform duration-200"
                aria-label="Facebook"
              >
                <FaFacebook className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-blue-600 hover:text-blue-700" />
              </a>

              {/* Chithi */}
              <a
                href="https://chithi.me/ammar767"
                target="_blank"
                rel="noreferrer"
                className="p-2 hover:scale-110 transition-transform duration-200"
                aria-label="Chithi"
              >
                <TbLetterC className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-emerald-600 hover:text-emerald-700" />
              </a>

              {/* Email */}
              <a
                href="mailto:ammarsw21@gmail.com"
                className="p-2 hover:scale-110 transition-transform duration-200"
                aria-label="Email"
              >
                <IoMdMail className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-red-600 hover:text-red-700" />
              </a>
            </div>

            {/* Developed By - Responsive text */}
            <div className="text-xs sm:text-sm text-gray-600 mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-100">
              <span className="block sm:inline">
                {t.developedBy}{" "}
                <a
                  href="https://genzitzone.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-600 hover:text-green-700 font-semibold transition-colors inline-block mt-1 sm:mt-0"
                >
                  Gen Z IT Zone
                </a>
              </span>
              <span className="block mt-1 text-xs text-gray-500">
                © {new Date().getFullYear()} All rights reserved
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
