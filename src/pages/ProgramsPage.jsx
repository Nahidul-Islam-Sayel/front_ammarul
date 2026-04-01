import axios from "axios";
import { useContext, useEffect, useState } from "react";
import {
  FaBookOpen,
  FaClock,
  FaExternalLinkAlt,
  FaPlayCircle,
  FaUsers,
} from "react-icons/fa";
import { userContext } from "../App";

export default function ProgramsList() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  const API_BASE_URL = "https://api.ammarulhoque.com";

  // ----- LANGUAGE: read from context -----
  const ctx = useContext(userContext);
  let ctxLangValue = undefined;

  if (Array.isArray(ctx)) {
    ctxLangValue = ctx[0];
  } else if (ctx && typeof ctx === "object") {
    ctxLangValue = ctx.language;
  }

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
      const stored = localStorage.getItem("language");
      return stored ?? undefined;
    } catch (e) {
      return undefined;
    }
  })();

  const [effectiveLang, setEffectiveLang] = useState(
    () => ctxLangValue ?? initialLangFromStorage ?? "en",
  );

  useEffect(() => {
    const newVal = ctxLangValue ?? localStorage.getItem("language") ?? "en";
    if (newVal !== effectiveLang) {
      setEffectiveLang(newVal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctxLangValue]);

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

  useEffect(() => {
    try {
      const toWrite = ctxLangValue ?? effectiveLang ?? "en";
      const prev = localStorage.getItem("language");
      if (prev !== toWrite) {
        localStorage.setItem("language", toWrite);
      }
    } catch (e) {
      // ignore
    }
  }, [ctxLangValue, effectiveLang]);

  const { code: languageCode, key: languageKey } = normalizeLang(effectiveLang);
  const isRTL = languageCode === "ar";

  // Multi-language texts
  const texts = {
    Bangla: {
      totalPrograms: "মোট প্রোগ্রাম",
      languages: "ভাষা",
      categories: "বিভাগ",
      livePrograms: "লাইভ প্রোগ্রাম",
      fee: "ফি",
      free: "বিনামূল্যে",
      watchPreview: "প্রিভিউ দেখুন",
      programDetails: "বিস্তারিত দেখুন",
      enrollNow: "এখনই ভর্তি হন",
      viewAllPrograms: "সব প্রোগ্রাম দেখুন",
      retryLoading: "পুনরায় লোড করুন",
      live: "লাইভ",
      recorded: "রেকর্ডকৃত",
      instructor: "প্রশিক্ষক",
      open: "খোলা",
      students: "শিক্ষার্থী",
      rating: "রেটিং",
      popular: "জনপ্রিয়",
      new: "নতুন",
      hours: "ঘণ্টা",
      lessons: "লেসন",
      startingSoon: "শীঘ্রই শুরু",
      discount: "ডিসকাউন্ট",
      explorePrograms: "প্রোগ্রাম এক্সপ্লোর করুন",
      transformFuture: "আপনার ভবিষ্যৎ গঠন করুন",
      learnFromExperts: "বিশেষজ্ঞদের থেকে শিখুন",
      joinNow: "এখনই যোগ দিন",
    },
    English: {
      totalPrograms: "Total Programs",
      languages: "Languages",
      categories: "Categories",
      livePrograms: "Live Programs",
      fee: "Fee",
      free: "Free",
      watchPreview: "Watch Preview",
      programDetails: "View Details",
      enrollNow: "Enroll Now",
      viewAllPrograms: "View All Programs",
      retryLoading: "Retry Loading",
      live: "Live",
      recorded: "Recorded",
      instructor: "Instructor",
      open: "Open",
      students: "Students",
      rating: "Rating",
      popular: "Popular",
      new: "New",
      hours: "Hours",
      lessons: "Lessons",
      startingSoon: "Starting Soon",
      discount: "Discount",
      explorePrograms: "Explore Programs",
      transformFuture: "Transform Your Future",
      learnFromExperts: "Learn from Industry Experts",
      joinNow: "Join Now",
    },
    Arabic: {
      totalPrograms: "إجمالي البرامج",
      languages: "اللغات",
      categories: "الفئات",
      livePrograms: "البرامج المباشرة",
      fee: "الرسوم",
      free: "مجاني",
      watchPreview: "شاهد المعاينة",
      programDetails: "عرض التفاصيل",
      enrollNow: "سجل الآن",
      viewAllPrograms: "عرض جميع البرامج",
      retryLoading: "إعادة التحميل",
      live: "مباشر",
      recorded: "مسجل",
      instructor: "المدرب",
      open: "مفتوح",
      students: "الطلاب",
      rating: "التقييم",
      popular: "شائع",
      new: "جديد",
      hours: "ساعات",
      lessons: "دروس",
      startingSoon: "يبدأ قريبًا",
      discount: "خصم",
      explorePrograms: "استكشف البرامج",
      transformFuture: "حول مستقبلك",
      learnFromExperts: "تعلم من خبراء الصناعة",
      joinNow: "انضم الآن",
    },
  };

  const t = texts[languageKey] || texts.English;

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/SingUpAdmin/courses`);

      // Transform API data exactly as in your original code
      const transformedPrograms = response.data.map((course, index) => ({
        id: course._id || index + 1,
        title: {
          bn: course.titleBn || "",
          en: course.titleEn || "",
          ar: course.titleAr || "",
        },
        instructor: {
          bn: course.instructorBn || "",
          en: course.instructorEn || "",
          ar: course.instructorAr || "",
        },
        duration: course.lessonHours
          ? `${course.lessonHours} ${t.hours}`
          : "Duration not specified",
        description:
          course.description ||
          `${course.language} course on ${course.category}`,
        image: course.banner
          ? `${API_BASE_URL}${course.banner}`
          : `https://ahmadalsayed.net/_next/image?url=%2Fprograms%2Fprogram_covers%2F${
              (index % 6) + 1
            }.png&w=1920&q=75`,
        originalData: course,
        price: course.pricing,
        discountPrice: course.discountPrice,
        type: course.type,
        category: course.category,
        language: course.language,
        videoLink: course.videoLink,
        lessons: course.lessonCount || "Multiple",
        enrollments: "Open for Enrollment",
      }));

      setPrograms(transformedPrograms);
      setError(null);
    } catch (err) {
      console.error("Error fetching programs:", err);
      setError("Failed to load programs. Please try again later.");

      // Use your original fallback data
      const staticPrograms = [
        {
          id: 1,
          title: {
            bn: "পদ্ধতিগত নির্মাণ প্রোগ্রাম",
            en: "Systematic Construction Program",
            ar: "برنامج البناء المنهجي",
          },
          instructor: {
            bn: "শেখ আহমেদ",
            en: "Sheikh Ahmed",
            ar: "الشيخ أحمد",
          },
          duration: "5 years of study",
          description:
            "An electronic, educational, and constructive legal program that combines deep legal grounding with comprehensive Islamic culture.",
          image:
            "https://ahmadalsayed.net/_next/image?url=%2Fprograms%2Fprogram_covers%2F6.png&w=1920&q=75",
          type: "Comprehensive",
          category: "Islamic Studies",
          language: "Arabic",
          enrollments: "Ongoing",
        },
        {
          id: 2,
          title: {
            bn: "সচেতনতার ভিত্তি",
            en: "Foundations of Awareness",
            ar: "أسس الوعي",
          },
          instructor: {
            bn: "ড. মুহাম্মদ",
            en: "Dr. Muhammad",
            ar: "د. محمد",
          },
          duration: "3 years of study",
          description:
            "A program focused on building awareness and sound intellectual foundations for individuals and communities.",
          image:
            "https://ahmadalsayed.net/_next/image?url=%2Fprograms%2Fprogram_covers%2F1.png&w=1920&q=75",
          type: "Foundation",
          category: "Awareness",
          language: "English/Arabic",
          enrollments: "Open",
        },
      ];

      setPrograms(staticPrograms);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get current title based on language
  const getCurrentTitle = (program) => {
    if (typeof program.title === "object") {
      return (
        program.title[languageCode] ||
        program.title.en ||
        program.title.bn ||
        "Untitled Course"
      );
    }
    return program.title || "Untitled Course";
  };

  // Helper function to get current instructor based on language
  const getCurrentInstructor = (program) => {
    if (typeof program.instructor === "object") {
      return (
        program.instructor[languageCode] ||
        program.instructor.en ||
        program.instructor.bn ||
        ""
      );
    }
    return program.instructor || "";
  };

  const handleReadMore = (program) => {
    if (program.videoLink) {
      window.open(program.videoLink, "_blank");
    } else {
      const currentTitle = getCurrentTitle(program);
      const currentInstructor = getCurrentInstructor(program);

      const details = `
Program Details:
Title: ${currentTitle}
${currentInstructor ? `Instructor: ${currentInstructor}` : ""}
Duration: ${program.duration}
Category: ${program.category || "General"}
Language: ${program.language || "Multiple"}
Type: ${program.type || "Regular"}
Lessons: ${program.lessons}
Description: ${program.description}
${program.price ? `Price: $${program.price}` : "Free Enrollment"}
${program.discountPrice ? `Discount Price: $${program.discountPrice}` : ""}
      `.trim();

      alert(details);
    }
  };

  const handleViewAll = () => {
    // This is now just a placeholder - can be removed or linked to a route
  };

  if (loading) {
    return (
      <div
        className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10 mt-8"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="flex justify-center mb-10">
          <img
            src="https://ahmadalsayed.net/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fprograms.07de6761.png&w=384&q=75"
            alt="Programs"
            className="w-[220px] sm:w-auto"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((skeleton) => (
              <div
                key={skeleton}
                className="bg-white rounded-xl shadow-lg p-6 animate-pulse"
              >
                <div className="h-48 bg-gray-200 rounded-xl mb-4"></div>
                <div className="h-6 bg-gray-200 rounded mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && programs.length === 0) {
    return (
      <div
        className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10 mt-8"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="flex justify-center mb-10">
          <img
            src="https://ahmadalsayed.net/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fprograms.07de6761.png&w=384&q=75"
            alt="Programs"
            className="w-[220px] sm:w-auto"
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 mb-8">
            <p className="text-red-600 text-lg mb-4">{error}</p>
            <button
              onClick={fetchPrograms}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              {t.retryLoading}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-10 mt-8"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* ENHANCED HEADER WITH ANIMATION */}
      <div className="relative flex justify-center mb-12">
        <div className="absolute inset-0 bg-gradient-to-r from-green-100 to-transparent opacity-20 h-32"></div>
        <img
          src="https://ahmadalsayed.net/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fprograms.07de6761.png&w=384&q=75"
          alt="Programs"
          className="w-[220px] sm:w-auto relative z-10 transform hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-green-400 to-green-600 rounded-full"></div>
      </div>

      {/* ENHANCED PROGRAM STATS */}
      <div className="max-w-7xl mx-auto px-4 mb-12">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-8 shadow-xl border border-green-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">
            {t.explorePrograms}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center group">
              <div className="inline-block p-4 bg-green-100 rounded-full mb-3 group-hover:bg-green-200 transition-colors">
                <FaBookOpen className="text-3xl text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-700 mb-2">
                {programs.length}
              </div>
              <div className="text-gray-600 font-medium">{t.totalPrograms}</div>
            </div>

            <div className="text-center group">
              <div className="inline-block p-4 bg-green-100 rounded-full mb-3 group-hover:bg-green-200 transition-colors">
                <span className="text-3xl text-green-600">🌐</span>
              </div>
              <div className="text-3xl font-bold text-green-700 mb-2">
                {Array.from(new Set(programs.map((p) => p.language))).filter(
                  Boolean,
                ).length || 2}
              </div>
              <div className="text-gray-600 font-medium">{t.languages}</div>
            </div>

            <div className="text-center group">
              <div className="inline-block p-4 bg-green-100 rounded-full mb-3 group-hover:bg-green-200 transition-colors">
                <span className="text-3xl text-green-600">🏷️</span>
              </div>
              <div className="text-3xl font-bold text-green-700 mb-2">
                {Array.from(new Set(programs.map((p) => p.category))).filter(
                  Boolean,
                ).length || 3}
              </div>
              <div className="text-gray-600 font-medium">{t.categories}</div>
            </div>

            <div className="text-center group">
              <div className="inline-block p-4 bg-green-100 rounded-full mb-3 group-hover:bg-green-200 transition-colors">
                <FaUsers className="text-3xl text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-700 mb-2">
                {programs.filter((p) => p.type === "live").length}
              </div>
              <div className="text-gray-600 font-medium">{t.livePrograms}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ENHANCED PROGRAM CARDS - GRID LAYOUT */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {programs.map((program, index) => {
            const currentTitle = getCurrentTitle(program);
            const currentInstructor = getCurrentInstructor(program);

            return (
              <div
                key={program.id}
                className={`bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
                  hoveredCard === program.id ? "ring-2 ring-green-400" : ""
                }`}
                onMouseEnter={() => setHoveredCard(program.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                {/* IMAGE SECTION WITH OVERLAY */}
                <div className="relative h-56 overflow-hidden group">
                  <img
                    src={program.image}
                    alt={currentTitle}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => {
                      e.target.src = `https://ahmadalsayed.net/_next/image?url=%2Fprograms%2Fprogram_covers%2F${
                        (program.id % 6) + 1
                      }.png&w=1920&q=75`;
                    }}
                  />

                  {/* GRADIENT OVERLAY */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  {/* BADGES */}
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {program.type && (
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          program.type === "live"
                            ? "bg-red-500 text-white shadow-lg"
                            : program.type === "recorded"
                              ? "bg-blue-500 text-white shadow-lg"
                              : "bg-green-500 text-white shadow-lg"
                        }`}
                      >
                        {program.type === "live" ? t.live : t.recorded}
                      </span>
                    )}

                    {program.discountPrice && (
                      <span className="px-3 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full shadow-lg">
                        {t.discount}
                      </span>
                    )}
                  </div>

                  {/* PLAY BUTTON FOR VIDEO */}
                  {program.videoLink && (
                    <button
                      onClick={() => window.open(program.videoLink, "_blank")}
                      className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transform hover:scale-110 transition-all"
                      title={t.watchPreview}
                    >
                      <FaPlayCircle className="text-2xl text-green-600" />
                    </button>
                  )}

                  {/* ENROLLMENT BADGE */}
                  <div className="absolute bottom-4 right-4">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-green-700 text-xs font-bold rounded-lg shadow-lg">
                      {program.enrollments || t.open}
                    </span>
                  </div>
                </div>

                {/* CARD CONTENT */}
                <div className="p-6">
                  {/* TITLE AND INSTRUCTOR */}
                  <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2 h-14">
                    {currentTitle}
                  </h3>

                  {currentInstructor && (
                    <p className="text-sm text-gray-600 mb-4 flex items-center">
                      <span className="font-semibold text-gray-700 mr-2">
                        {t.instructor}:
                      </span>
                      {currentInstructor}
                    </p>
                  )}

                  {/* DESCRIPTION */}
                  <p className="text-gray-600 text-sm mb-6 line-clamp-3 h-16">
                    {program.description}
                  </p>

                  {/* METADATA */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    <div className="flex items-center text-xs text-gray-500 bg-gray-50 px-3 py-1 rounded-lg">
                      <FaClock className="mr-1 text-green-500" />
                      <span>{program.duration}</span>
                    </div>

                    {program.language && (
                      <div className="flex items-center text-xs text-gray-500 bg-gray-50 px-3 py-1 rounded-lg">
                        <span className="mr-1 text-green-500">🌐</span>
                        <span>{program.language}</span>
                      </div>
                    )}

                    {program.category && (
                      <div className="flex items-center text-xs text-gray-500 bg-gray-50 px-3 py-1 rounded-lg">
                        <span className="mr-1 text-green-500">🏷️</span>
                        <span>{program.category}</span>
                      </div>
                    )}

                    {program.lessons && (
                      <div className="flex items-center text-xs text-gray-500 bg-gray-50 px-3 py-1 rounded-lg">
                        <span className="mr-1 text-green-500">📖</span>
                        <span>
                          {program.lessons} {t.lessons}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* PRICE SECTION */}
                  {program.price && (
                    <div className="mb-6">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-500">
                          {t.fee}:
                        </span>
                        {program.discountPrice ? (
                          <>
                            <span className="text-xl font-bold text-green-600">
                              ${program.discountPrice}
                            </span>
                            <span className="text-sm line-through text-gray-400">
                              ${program.price}
                            </span>
                          </>
                        ) : (
                          <span className="text-xl font-bold text-gray-800">
                            ${program.price}
                          </span>
                        )}
                        {!program.price && (
                          <span className="text-xl font-bold text-green-600">
                            {t.free}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ACTION BUTTONS */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleReadMore(program)}
                      className="flex-1 px-4 py-3 text-sm font-medium text-green-600 hover:text-green-700 border border-green-200 hover:border-green-300 rounded-xl hover:bg-green-50 transition-all flex items-center justify-center gap-2"
                    >
                      {program.videoLink ? t.watchPreview : t.programDetails}
                      <FaExternalLinkAlt className="text-xs" />
                    </button>

                    <button
                      onClick={() => handleReadMore(program)}
                      className="flex-1 px-4 py-3 text-sm font-medium bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-105 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      {t.enrollNow}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ENHANCED FOOTER CTA */}
        {/* {programs.length > 0 && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-8 mb-8 shadow-xl border border-green-100">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {t.transformFuture}
              </h2>
              <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                {t.learnFromExperts}
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={handleViewAll}
                  className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold rounded-xl hover:from-green-700 hover:to-green-800 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  {t.viewAllPrograms}{" "}
                  <span className="text-lg">({programs.length})</span>
                </button>
                <button className="px-8 py-3 border-2 border-green-600 text-green-600 font-bold rounded-xl hover:bg-green-50 transition-all">
                  {t.joinNow}
                </button>
              </div>
            </div>
          </div>
        )} */}

        {/* ENHANCED ERROR MESSAGE */}
        {error && programs.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 text-center shadow-lg mb-8">
            <div className="flex items-center justify-center gap-3">
              <span className="text-2xl">⚠️</span>
              <p className="text-yellow-700 font-medium">
                {error} (Showing cached data)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* FLOATING ACTION BUTTON */}
      <button
        onClick={handleViewAll}
        className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-110"
        title={t.viewAllPrograms}
      >
        <FaExternalLinkAlt className="text-xl" />
      </button>
    </div>
  );
}
