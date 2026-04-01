"use client";

import { useContext, useEffect, useState } from "react";
import { FaBook, FaCalendarAlt, FaUsers, FaVideo } from "react-icons/fa";
import { ImSpinner9 } from "react-icons/im";
import { userContext } from "../App";

const Banner = () => {
  const [bannerData, setBannerData] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_BASE = "https://api.ammarulhoque.com";

  // ----- LANGUAGE: read from context -----
  const ctx = useContext(userContext);
  let ctxLangValue = undefined;

  if (Array.isArray(ctx)) {
    ctxLangValue = ctx[0];
  } else if (ctx && typeof ctx === "object") {
    ctxLangValue = ctx.language;
  }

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
    () => ctxLangValue ?? initialLangFromStorage ?? "en",
  );

  // update effectiveLang when context changes
  useEffect(() => {
    const newVal = ctxLangValue ?? localStorage.getItem("language") ?? "en";
    if (newVal !== effectiveLang) {
      setEffectiveLang(newVal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxLangValue]);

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
      const toWrite = ctxLangValue ?? effectiveLang ?? "en";
      const prev = localStorage.getItem("language");
      if (prev !== toWrite) {
        localStorage.setItem("language", toWrite);
      }
    } catch (e) {
      // ignore storage errors
    }
  }, [ctxLangValue, effectiveLang]);

  const { code: languageCode, key: languageKey } = normalizeLang(effectiveLang);

  useEffect(() => {
    fetchBannerData();
  }, []);

  const fetchBannerData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/SingUpAdmin/banner`);

      if (res.ok) {
        const data = await res.json();
        console.log(data);
        setBannerData(data);
      } else {
        // Fallback to default data if API fails
      }
    } catch (error) {
      console.error("Error fetching banner:", error);
      // Fallback to default data
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 pt-6 pb-12 md:pt-8">
        <div className="flex justify-center items-center h-64">
          <ImSpinner9 className="animate-spin text-4xl text-green-600" />
        </div>
      </div>
    );
  }

  // Multi-language support with fallbacks
  const currentName =
    bannerData?.name?.[languageCode] ||
    bannerData?.name?.en ||
    "Muhammad Ammarul Haque";

  const currentDesignation =
    bannerData?.designation?.[languageCode] ||
    bannerData?.designation?.en ||
    "Scholar & Reformer";

  const currentMessage =
    bannerData?.message?.[languageCode] ||
    bannerData?.message?.en ||
    "My message: The comprehensive construction of reformers...";

  // Texts for UI labels
  const texts = {
    Bangla: {
      books: "বই",
      lectures: "লেকচার",
      programs: "প্রোগ্রাম",
      students: "শিক্ষার্থী",
    },
    English: {
      books: "Books",
      lectures: "Lectures",
      programs: "Programs",
      students: "Students",
    },
    Arabic: {
      books: "كتب",
      lectures: "محاضرات",
      programs: "برامج",
      students: "طلاب",
    },
  };

  const t = texts[languageKey] || texts.English;

  // Determine text direction based on language
  const isRTL = languageCode === "ar";

  return (
    <div className="container mx-auto px-4 pt-6 pb-12 md:pt-8">
      <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-8 md:gap-12">
        {/* Profile Image - Always on left */}
        <div className="w-full lg:w-2/5 flex justify-center lg:justify-start">
          <div className="relative">
            <img
              className="rounded-full w-40 h-40 sm:w-48 sm:h-48 md:w-56 md:h-56 lg:w-64 lg:h-64 object-cover border-4 border-white shadow-xl"
              src={
                bannerData?.image?.startsWith("http")
                  ? bannerData.image
                  : `${API_BASE}${bannerData?.image}` ||
                    "../assets/profileimage.jpeg"
              }
              alt={currentName}
            />
            {/* Decorative circle */}
            <div className="absolute -top-2 -right-2 w-16 h-16 bg-green-100 rounded-full -z-10"></div>
            <div className="absolute -bottom-2 -left-2 w-12 h-12 bg-yellow-100 rounded-full -z-10"></div>
          </div>
        </div>

        {/* Text Content - Always on right, but RTL text direction for Arabic */}
        <div
          className={`w-full lg:w-3/5 text-center lg:text-right`}
          dir={isRTL ? "rtl" : "ltr"}
        >
          <div className="inline-block px-4 py-2 bg-green-50 rounded-full mb-4">
            <span className="text-sm font-semibold text-green-700">
              {currentDesignation}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 leading-tight">
            {currentName}
          </h1>

          <div className="mt-4 md:mt-6 p-4 md:p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm">
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 leading-relaxed">
              {currentMessage}
            </p>
          </div>

          {/* Stats */}
          {bannerData?.stats && (
            <div className="mt-6 md:mt-8 flex flex-wrap justify-center lg:justify-end gap-4 md:gap-6">
              {bannerData.stats.books > 0 && (
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-green-600 flex items-center justify-center gap-2">
                    <FaBook />
                    {bannerData.stats.books}+
                  </div>
                  <div className="text-xs md:text-sm text-gray-500">
                    {t.books}
                  </div>
                </div>
              )}
              {bannerData.stats.lectures > 0 && (
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-green-600 flex items-center justify-center gap-2">
                    <FaVideo />
                    {bannerData.stats.lectures}+
                  </div>
                  <div className="text-xs md:text-sm text-gray-500">
                    {t.lectures}
                  </div>
                </div>
              )}
              {bannerData.stats.programs > 0 && (
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-green-600 flex items-center justify-center gap-2">
                    <FaCalendarAlt />
                    {bannerData.stats.programs}+
                  </div>
                  <div className="text-xs md:text-sm text-gray-500">
                    {t.programs}
                  </div>
                </div>
              )}
              {bannerData.stats.students > 0 && (
                <div className="text-center">
                  <div className="text-xl md:text-2xl font-bold text-green-600 flex items-center justify-center gap-2">
                    <FaUsers />
                    {bannerData.stats.students > 1000
                      ? `${(bannerData.stats.students / 1000).toFixed(0)}K+`
                      : `${bannerData.stats.students}+`}
                  </div>
                  <div className="text-xs md:text-sm text-gray-500">
                    {t.students}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Banner;
