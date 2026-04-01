"use client";

import { useContext, useEffect, useRef, useState } from "react";
import {
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaPlay,
} from "react-icons/fa";
import { userContext } from "../App";

export default function LecturesSlider() {
  const [currentPage, setCurrentPage] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = "https://api.ammarulhoque.com";

  // Refs
  const playerRef = useRef(null);
  const dropdownRef = useRef(null);

  // ----- LANGUAGE -----
  const ctx = useContext(userContext);
  let ctxLangValue = undefined;
  if (Array.isArray(ctx)) ctxLangValue = ctx[0];
  else if (ctx && typeof ctx === "object") ctxLangValue = ctx.language;

  const normalizeLang = (val) => {
    if (!val) return { code: "en", key: "English" };
    const v = String(val).toLowerCase();
    if (v === "bn" || v === "bangla" || v === "bengali" || v === "বাংলা")
      return { code: "bn", key: "Bangla" };
    if (v === "ar" || v === "arabic" || v === "العربية")
      return { code: "ar", key: "Arabic" };
    return { code: "en", key: "English" };
  };

  const initialLangFromStorage = (() => {
    try {
      return localStorage.getItem("language") ?? undefined;
    } catch (e) {
      return undefined;
    }
  })();

  const [effectiveLang, setEffectiveLang] = useState(
    () => ctxLangValue ?? initialLangFromStorage ?? "en",
  );

  useEffect(() => {
    const newVal = ctxLangValue ?? localStorage.getItem("language") ?? "en";
    if (newVal !== effectiveLang) setEffectiveLang(newVal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxLangValue]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "language") setEffectiveLang(e.newValue ?? "en");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    try {
      const toWrite = ctxLangValue ?? effectiveLang ?? "en";
      const prev = localStorage.getItem("language");
      if (prev !== toWrite) localStorage.setItem("language", toWrite);
    } catch (e) {}
  }, [ctxLangValue, effectiveLang]);

  const { code: languageCode, key: languageKey } = normalizeLang(effectiveLang);
  const isRTL = languageCode === "ar";

  const texts = {
    Bangla: {
      sectionTitle: "ইসলামিক ভিডিও লেকচার",
      sectionDescription: "সত্যিকারের ইসলামী শিক্ষা থেকে দেখুন এবং শিখুন",
      viewAllVideos: "সব ভিডিও দেখুন",
      videoPlaylist: "ভিডিও প্লেলিস্ট",
      updatedWeekly: "সাপ্তাহিক আপডেট",
      quickStats: "দ্রুত পরিসংখ্যান",
      videos: "ভিডিও",
      categories: "বিভাগ",
      lecture: "লেকচার",
      of: "এর",
      islamicStudies: "ইসলামিক পাঠ",
      previous: "পূর্ববর্তী",
      next: "পরবর্তী",
      allCategories: "সব বিভাগ",
      noVideos: "এই বিভাগে কোনো ভিডিও নেই",
    },
    English: {
      sectionTitle: "Islamic Video Lectures",
      sectionDescription: "Watch and learn from authentic Islamic teachings",
      viewAllVideos: "View All Videos",
      videoPlaylist: "Video Playlist",
      updatedWeekly: "Updated weekly",
      quickStats: "Quick Stats",
      videos: "Videos",
      categories: "Categories",
      lecture: "Lecture",
      of: "of",
      islamicStudies: "Islamic Studies",
      previous: "Previous",
      next: "Next",
      allCategories: "All Categories",
      noVideos: "No videos in this category",
    },
    Arabic: {
      sectionTitle: "محاضرات الفيديو الإسلامية",
      sectionDescription: "شاهد وتعلم من التعاليم الإسلامية الأصيلة",
      viewAllVideos: "عرض جميع مقاطع الفيديو",
      videoPlaylist: "قائمة تشغيل الفيديو",
      updatedWeekly: "تحديث أسبوعي",
      quickStats: "إحصائيات سريعة",
      videos: "مقاطع الفيديو",
      categories: "الفئات",
      lecture: "محاضرة",
      of: "من",
      islamicStudies: "الدراسات الإسلامية",
      previous: "السابق",
      next: "التالي",
      allCategories: "جميع الفئات",
      noVideos: "لا توجد مقاطع فيديو في هذه الفئة",
    },
  };

  const t = texts[languageKey] || texts.English;

  const colors = {
    primary: "#004225",
    primaryLight: "#E8F5E9",
    textDark: "#1A3C27",
    textLight: "#4A7C59",
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handle = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [videosRes, catsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/SingUpAdmin/videos`),
        fetch(`${API_BASE_URL}/SingUpAdmin/video-categories`),
      ]);
      const videosData = await videosRes.json();
      const catsData = await catsRes.json();

      if (videosRes.ok) {
        setVideos(
          videosData.map((video, i) => ({
            id: video._id || i + 1,
            title: video.title || "Islamic Lecture",
            videoUrl: video.videoUrl,
            category: video.category || "",
          })),
        );
      } else {
        setVideos(getDefaultLectures());
      }
      if (catsRes.ok && Array.isArray(catsData)) setCategories(catsData);
      setError(null);
    } catch (err) {
      setError("Failed to load videos");
      setVideos(getDefaultLectures());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultLectures = () => [
    {
      id: 1,
      title: "Understanding Islamic Monotheism (Tawheed)",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      category: "Aqeedah",
    },
    {
      id: 2,
      title: "The Importance of Salah in Islam",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      category: "Ibadah",
    },
    {
      id: 3,
      title: "The Life of Prophet Muhammad (PBUH)",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      category: "Seerah",
    },
    {
      id: 4,
      title: "Quran Interpretation: Surah Al-Fatiha",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      category: "Tafseer",
    },
  ];

  const filteredVideos =
    activeCategory === "All"
      ? videos
      : videos.filter((v) => v.category === activeCategory);

  const getCategoryCount = (val) =>
    val === "All"
      ? videos.length
      : videos.filter((v) => v.category === val).length;

  const dropdownOptions = [
    { label: t.allCategories, value: "All" },
    ...categories.map((c) => ({ label: c.name, value: c.name })),
  ];
  const activeCategoryLabel =
    dropdownOptions.find((o) => o.value === activeCategory)?.label ||
    t.allCategories;

  const handleCategoryChange = (value) => {
    setActiveCategory(value);
    setCurrentPage(0);
    setDropdownOpen(false);
  };

  // Scroll to player on mobile when video selected
  const scrollToPlayer = () => {
    if (playerRef.current && window.innerWidth < 1024) {
      setTimeout(() => {
        playerRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 50);
    }
  };

  const handleNextPage = () => {
    if (isAnimating || filteredVideos.length === 0) return;
    setIsAnimating(true);
    setCurrentPage((prev) => (prev + 1) % filteredVideos.length);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const handlePrevPage = () => {
    if (isAnimating || filteredVideos.length === 0) return;
    setIsAnimating(true);
    setCurrentPage(
      (prev) => (prev - 1 + filteredVideos.length) % filteredVideos.length,
    );
    setTimeout(() => setIsAnimating(false), 300);
  };

  const handleDotClick = (index) => {
    if (isAnimating || index === currentPage || filteredVideos.length === 0)
      return;
    setIsAnimating(true);
    setCurrentPage(index);
    setTimeout(() => setIsAnimating(false), 300);
  };

  // Click playlist row → select + scroll on mobile
  const handleVideoSelect = (idx) => {
    if (idx === currentPage) {
      scrollToPlayer();
      return;
    }
    handleDotClick(idx);
    scrollToPlayer();
  };

  useEffect(() => {
    if (filteredVideos.length <= 1) return;
    const interval = setInterval(handleNextPage, 10000);
    return () => clearInterval(interval);
  }, [currentPage, filteredVideos.length]);

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        className="bg-gradient-to-b from-emerald-50 to-white py-12 px-4 md:px-8"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-800">{t.sectionTitle}</h2>
          <div
            className="w-16 h-[2px] mt-1 mb-8"
            style={{ backgroundColor: colors.primary }}
          />
          <div className="flex items-center justify-center py-20">
            <div
              className="animate-spin rounded-full h-12 w-12 border-b-2"
              style={{ borderColor: colors.primary }}
            />
            <span className="ml-3 text-gray-600">Loading videos...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error && videos.length === 0) {
    return (
      <div
        className="bg-gradient-to-b from-emerald-50 to-white py-12 px-4 md:px-8"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="max-w-md mx-auto text-center bg-white p-8 rounded-xl shadow-sm border border-red-100 mt-8">
          <span className="text-2xl text-red-500">⚠️</span>
          <p className="text-red-500 my-4">{error}</p>
          <button
            onClick={fetchData}
            className="px-5 py-2 text-white rounded-lg"
            style={{ backgroundColor: colors.primary }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div
        className="bg-gradient-to-b from-emerald-50 to-white py-12 px-4 md:px-8"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="max-w-7xl mx-auto text-center py-20">
          <span className="text-4xl">📹</span>
          <p className="text-gray-500 mt-3">No videos available</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-gradient-to-b from-emerald-50 to-white py-12 px-4 md:px-8"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2
              className="text-2xl md:text-3xl font-bold"
              style={{ color: colors.textDark }}
            >
              {t.sectionTitle}
            </h2>
            <div
              className="w-16 h-1 mt-2 rounded-full"
              style={{ backgroundColor: colors.primary }}
            />
            <p className="text-sm mt-2" style={{ color: colors.textLight }}>
              {t.sectionDescription}
            </p>
          </div>
          <a
            href="https://www.youtube.com/@Ammarulhoqueofficial"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 text-white rounded-lg hover:opacity-90 transition flex items-center gap-2 shadow-sm shrink-0"
            style={{ backgroundColor: colors.primary }}
          >
            <FaPlay className="w-4 h-4" />
            {t.viewAllVideos}
          </a>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: Playlist */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              {/* Playlist header row */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h4
                    className="text-lg font-semibold"
                    style={{ color: colors.textDark }}
                  >
                    {t.videoPlaylist}
                  </h4>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span
                      className="text-sm px-3 py-1 rounded-full font-medium"
                      style={{
                        backgroundColor: colors.primaryLight,
                        color: colors.primary,
                      }}
                    >
                      {filteredVideos.length} {t.videos.toLowerCase()}
                    </span>
                    <span className="text-xs text-gray-400">
                      {t.updatedWeekly}
                    </span>
                  </div>
                </div>

                {/* Category Dropdown */}
                {categories.length > 0 && (
                  <div className="relative flex-shrink-0" ref={dropdownRef}>
                    <button
                      onClick={() => setDropdownOpen((p) => !p)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-all duration-200 hover:shadow-sm"
                      style={{
                        backgroundColor:
                          activeCategory !== "All" ? colors.primary : "white",
                        color:
                          activeCategory !== "All" ? "white" : colors.textDark,
                        borderColor:
                          activeCategory !== "All" ? colors.primary : "#d1d5db",
                      }}
                    >
                      <span className="max-w-[72px] truncate">
                        {activeCategoryLabel}
                      </span>
                      <FaChevronDown
                        className="w-2 h-2 flex-shrink-0 transition-transform duration-200"
                        style={{
                          transform: dropdownOpen
                            ? "rotate(180deg)"
                            : "rotate(0deg)",
                        }}
                      />
                    </button>

                    {dropdownOpen && (
                      <div
                        className="absolute right-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-gray-100 py-1.5 min-w-[175px]"
                        style={{ boxShadow: "0 8px 28px rgba(0,66,37,0.14)" }}
                      >
                        {dropdownOptions.map((opt) => {
                          const count = getCategoryCount(opt.value);
                          const isAct = activeCategory === opt.value;
                          return (
                            <button
                              key={opt.value}
                              onClick={() => handleCategoryChange(opt.value)}
                              className="w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-emerald-50"
                              style={{
                                color: isAct ? colors.primary : colors.textDark,
                              }}
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className="w-1.5 h-1.5 rounded-full flex-shrink-0 transition-opacity"
                                  style={{
                                    backgroundColor: colors.primary,
                                    opacity: isAct ? 1 : 0,
                                  }}
                                />
                                <span className={isAct ? "font-semibold" : ""}>
                                  {opt.label}
                                </span>
                              </span>
                              <span
                                className="text-xs px-2 py-0.5 rounded-full ml-3 font-medium"
                                style={{
                                  backgroundColor: isAct
                                    ? colors.primaryLight
                                    : "#f3f4f6",
                                  color: isAct ? colors.primary : "#9ca3af",
                                }}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Active filter pill with clear */}
              {activeCategory !== "All" && (
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1.5"
                    style={{
                      backgroundColor: colors.primaryLight,
                      color: colors.primary,
                    }}
                  >
                    {activeCategory}
                    <button
                      onClick={() => handleCategoryChange("All")}
                      className="hover:opacity-60 font-bold leading-none text-sm ml-0.5"
                      title="Clear filter"
                    >
                      ×
                    </button>
                  </span>
                </div>
              )}

              {/* Video list */}
              {filteredVideos.length === 0 ? (
                <div
                  className="text-center py-10"
                  style={{ color: colors.textLight }}
                >
                  <span className="text-3xl block mb-2">📹</span>
                  <p className="text-sm">{t.noVideos}</p>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
                  {filteredVideos.map((video, idx) => {
                    const isAct = currentPage === idx;
                    return (
                      <div
                        key={video.id}
                        onClick={() => handleVideoSelect(idx)}
                        className="flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 border-l-4"
                        style={{
                          backgroundColor: isAct
                            ? colors.primaryLight
                            : "transparent",
                          borderLeftColor: isAct
                            ? colors.primary
                            : "transparent",
                        }}
                        onMouseEnter={(e) => {
                          if (!isAct)
                            e.currentTarget.style.backgroundColor = "#f9fafb";
                        }}
                        onMouseLeave={(e) => {
                          if (!isAct)
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{
                              backgroundColor: isAct
                                ? colors.primary
                                : colors.primaryLight,
                            }}
                          >
                            <FaPlay
                              className="w-3 h-3"
                              style={{
                                color: isAct ? "white" : colors.primary,
                              }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p
                              className="text-sm font-medium truncate"
                              style={{ color: colors.textDark }}
                            >
                              {video.title}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span
                                className="text-xs"
                                style={{ color: colors.textLight }}
                              >
                                {t.lecture} {idx + 1}
                              </span>
                              {video.category && (
                                <>
                                  <span className="text-xs text-gray-300">
                                    •
                                  </span>
                                  <span
                                    className="text-xs px-1.5 py-0.5 rounded-full"
                                    style={{
                                      backgroundColor: colors.primaryLight,
                                      color: colors.primary,
                                    }}
                                  >
                                    {video.category}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div
                          className="w-7 h-6 rounded flex items-center justify-center text-xs font-bold flex-shrink-0 ml-2"
                          style={{
                            backgroundColor: isAct ? colors.primary : "#f3f4f6",
                            color: isAct ? "white" : colors.textLight,
                          }}
                        >
                          {idx + 1}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <h5
                className="font-medium mb-3"
                style={{ color: colors.textDark }}
              >
                {t.quickStats}
              </h5>
              <div className="grid grid-cols-2 gap-3">
                <div
                  className="text-center p-3 rounded-lg"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <div
                    className="text-xl font-bold"
                    style={{ color: colors.primary }}
                  >
                    {filteredVideos.length}
                  </div>
                  <div className="text-xs" style={{ color: colors.textLight }}>
                    {t.videos}
                  </div>
                </div>
                <div
                  className="text-center p-3 rounded-lg"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <div
                    className="text-xl font-bold"
                    style={{ color: colors.primary }}
                  >
                    {categories.length || "10+"}
                  </div>
                  <div className="text-xs" style={{ color: colors.textLight }}>
                    {t.categories}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Video Player */}
          <div className="lg:col-span-2" ref={playerRef}>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="relative w-full h-0 pb-[56.25%]">
                <iframe
                  key={filteredVideos[currentPage]?.id}
                  className="absolute top-0 left-0 w-full h-full"
                  src={
                    filteredVideos[currentPage]?.videoUrl ||
                    "https://www.youtube.com/embed/HM-b3wd7LwQ?si=kaHXWYFO0ot-BVTI"
                  }
                  title={filteredVideos[currentPage]?.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              <div className="p-5">
                {filteredVideos[currentPage]?.category && (
                  <span
                    className="inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3"
                    style={{
                      backgroundColor: colors.primaryLight,
                      color: colors.primary,
                    }}
                  >
                    {filteredVideos[currentPage].category}
                  </span>
                )}
                <h3
                  className="text-xl font-bold mb-2"
                  style={{ color: colors.textDark }}
                >
                  {filteredVideos[currentPage]?.title}
                </h3>
                <div
                  className="flex items-center gap-2 text-sm flex-wrap"
                  style={{ color: colors.textLight }}
                >
                  <span>
                    {t.lecture} {currentPage + 1} {t.of} {filteredVideos.length}
                  </span>
                  <span>•</span>
                  <span>{t.islamicStudies}</span>
                  {activeCategory !== "All" && (
                    <>
                      <span>•</span>
                      <span
                        className="font-semibold"
                        style={{ color: colors.primary }}
                      >
                        {activeCategory}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-100">
                  <button
                    onClick={handlePrevPage}
                    disabled={isAnimating}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-80 transition disabled:opacity-50"
                    style={{
                      backgroundColor: colors.primaryLight,
                      color: colors.primary,
                    }}
                  >
                    <FaChevronLeft className="w-3 h-3" />
                    {t.previous}
                  </button>

                  <div className="flex items-center gap-1.5 flex-wrap justify-center max-w-[200px]">
                    {filteredVideos.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => handleDotClick(index)}
                        className="rounded-full transition-all duration-300"
                        style={{
                          width: index === currentPage ? 24 : 8,
                          height: 8,
                          backgroundColor:
                            index === currentPage
                              ? colors.primary
                              : colors.textLight + "40",
                        }}
                      />
                    ))}
                  </div>

                  <button
                    onClick={handleNextPage}
                    disabled={isAnimating}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg hover:opacity-80 transition disabled:opacity-50 text-white"
                    style={{ backgroundColor: colors.primary }}
                  >
                    {t.next}
                    <FaChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
