import axios from "axios";
import { useContext, useEffect, useState } from "react";
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaUsers,
} from "react-icons/fa";
import { userContext } from "../App";

export default function ProgramsSlider() {
  const [currentProgram, setCurrentProgram] = useState(0);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = "https://api.ammarulhoque.com";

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

  // Determine text direction based on language
  const isRTL = languageCode === "ar";

  // Multi-language texts for UI
  const texts = {
    Bangla: {
      sectionTitle: "শিক্ষামূলক প্রোগ্রাম",
      sectionDescription:
        "ব্যাপক শিক্ষা এবং ব্যক্তিগত উন্নয়নের জন্য ডিজাইন করা আমাদের কাঠামোগত প্রোগ্রামে যোগ দিন",
      duration: "সময়কাল",
      status: "অবস্থা",
      availability: "উপলব্ধতা",
      price: "মূল্য",
      enrollNow: "এখনই ভর্তি হন",
      watchPreview: "প্রিভিউ দেখুন",
      programDetails: "প্রোগ্রাম বিস্তারিত",
      program: "প্রোগ্রাম",
      of: "এর",
      liveProgram: "লাইভ প্রোগ্রাম",
      featuredProgram: "বৈশিষ্ট্যযুক্ত প্রোগ্রাম",
      loading: "প্রোগ্রাম লোড হচ্ছে...",
      noPrograms: "এই মুহূর্তে কোন প্রোগ্রাম উপলব্ধ নেই। পরে আবার চেক করুন।",
      enrollmentMessage: "এর জন্য ভর্তি",
      wouldOpenHere: "এখানে খুলবে।",
      courseDetails: "কোর্সের বিস্তারিত",
      title: "শিরোনাম",
      category: "বিভাগ",
      language: "ভাষা",
      type: "ধরন",
      free: "বিনামূল্যে",
      discountPrice: "ছাড়ের মূল্য",
      recorded: "রেকর্ডকৃত",
      live: "লাইভ",
    },
    English: {
      sectionTitle: "Educational Programs",
      sectionDescription:
        "Join our structured programs designed for comprehensive learning and personal development",
      duration: "Duration",
      status: "Status",
      availability: "Availability",
      price: "Price",
      enrollNow: "Enroll Now",
      watchPreview: "Watch Preview",
      programDetails: "Program Details",
      program: "Program",
      of: "of",
      liveProgram: "Live Program",
      featuredProgram: "Featured Program",
      loading: "Loading programs...",
      noPrograms:
        "No programs available at the moment. Please check back later.",
      enrollmentMessage: "Enrollment for",
      wouldOpenHere: "would open here.",
      courseDetails: "Course Details",
      title: "Title",
      category: "Category",
      language: "Language",
      type: "Type",
      free: "Free",
      discountPrice: "Discount Price",
      recorded: "Recorded",
      live: "Live",
    },
    Arabic: {
      sectionTitle: "البرامج التعليمية",
      sectionDescription:
        "انضم إلى برامجنا المنظمة المصممة للتعلم الشامل والتنمية الشخصية",
      duration: "المدة",
      status: "الحالة",
      availability: "التوفر",
      price: "السعر",
      enrollNow: "سجل الآن",
      watchPreview: "شاهد المعاينة",
      programDetails: "تفاصيل البرنامج",
      program: "برنامج",
      of: "من",
      liveProgram: "برنامج مباشر",
      featuredProgram: "البرنامج المميز",
      loading: "جاري تحميل البرامج...",
      noPrograms:
        "لا توجد برامج متاحة في الوقت الحالي. يرجى التحقق مرة أخرى لاحقًا.",
      enrollmentMessage: "التسجيل في",
      wouldOpenHere: "سيفتح هنا.",
      courseDetails: "تفاصيل الدورة",
      title: "العنوان",
      category: "الفئة",
      language: "اللغة",
      type: "النوع",
      free: "مجاني",
      discountPrice: "سعر الخصم",
      recorded: "مسجل",
      live: "مباشر",
    },
  };

  const t = texts[languageKey] || texts.English;

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/SingUpAdmin/courses`);

      // Transform the API data to match the component's expected format
      const transformedPrograms = response.data.map((course, index) => ({
        id: course._id || index + 1,
        // Multi-language title support
        title: {
          bn: course.titleBn || "",
          en: course.titleEn || "",
          ar: course.titleAr || "",
        },
        // Multi-language instructor support
        instructor: {
          bn: course.instructorBn || "",
          en: course.instructorEn || "",
          ar: course.instructorAr || "",
        },
        description:
          course.description ||
          `${course.language} course on ${course.category}`,
        duration: course.lessonHours || "Not specified",
        participants: "Enroll Now",
        startDate: "Ongoing Enrollment",
        image: course.banner
          ? `${API_BASE_URL}${course.banner}`
          : `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80`,
        originalData: course,
        price: course.pricing,
        discountPrice: course.discountPrice,
        type: course.type,
        category: course.category,
        language: course.language,
        videoLink: course.videoLink,
        totalLessons: course.totalLessons,
      }));

      setPrograms(transformedPrograms);
      setError(null);
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError("Failed to load programs. Please try again later.");

      // Fallback to static data if API fails
      setPrograms([
        {
          id: 1,
          title: {
            bn: "সংস্কারক প্রশিক্ষণ প্রোগ্রাম",
            en: "Reformers Training Program",
            ar: "برنامج تدريب المصلحين",
          },
          instructor: {
            bn: "শেখ আহমেদ",
            en: "Sheikh Ahmed",
            ar: "الشيخ أحمد",
          },
          description:
            "A comprehensive program designed to equip individuals with knowledge and skills for effective societal reform.",
          duration: "6 Months",
          participants: "500+",
          startDate: "March 2024",
          image:
            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
          category: "Training",
          language: "Multiple",
          type: "recorded",
        },
        {
          id: 2,
          title: {
            bn: "কুরআনিক স্টাডিজ ইনটেনসিভ",
            en: "Quranic Studies Intensive",
            ar: "دراسات قرآنية مكثفة",
          },
          instructor: {
            bn: "ড. মুহাম্মদ",
            en: "Dr. Muhammad",
            ar: "د. محمد",
          },
          description:
            "Deep dive into Quranic sciences, tafsir, and application of Quranic teachings in modern contexts.",
          duration: "3 Months",
          participants: "300+",
          startDate: "April 2024",
          image:
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
          category: "Quran",
          language: "Arabic",
          type: "live",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const nextProgram = () => {
    if (programs.length === 0) return;
    setCurrentProgram((prev) => (prev + 1) % programs.length);
  };

  const prevProgram = () => {
    if (programs.length === 0) return;
    setCurrentProgram((prev) => (prev - 1 + programs.length) % programs.length);
  };

  const handleEnroll = () => {
    if (programs.length === 0) return;
    const currentCourse = programs[currentProgram];

    // If there's a video link, open it
    if (currentCourse.videoLink) {
      window.open(currentCourse.videoLink, "_blank");
    } else {
      // Otherwise, show enrollment modal or redirect
      const courseTitle = getCurrentTitle(currentCourse);
      alert(`${t.enrollmentMessage} "${courseTitle}" ${t.wouldOpenHere}`);
    }
  };

  const handleDetails = () => {
    if (programs.length === 0) return;
    const currentCourse = programs[currentProgram];
    const courseTitle = getCurrentTitle(currentCourse);
    const courseInstructor = getCurrentInstructor(currentCourse);

    // Show more details about the course
    const details = `
${t.courseDetails}:
${t.title}: ${courseTitle}
${
  languageKey === "Bangla"
    ? "প্রশিক্ষক"
    : languageKey === "Arabic"
      ? "المدرب"
      : "Instructor"
}: ${courseInstructor}
${t.duration}: ${currentCourse.duration}
${t.category}: ${currentCourse.category || "General"}
${t.language}: ${currentCourse.language || "Multiple"}
${t.type}: ${currentCourse.type === "live" ? t.live : t.recorded}
${t.price}: ${currentCourse.price ? `${currentCourse.price}৳` : t.free}
${
  currentCourse.discountPrice
    ? `${t.discountPrice}: ${currentCourse.discountPrice}৳`
    : ""
}
${currentCourse.description || ""}
    `.trim();

    alert(details);
  };

  // Helper function to get current title based on language
  const getCurrentTitle = (course) => {
    if (typeof course.title === "object") {
      return (
        course.title[languageCode] ||
        course.title.en ||
        course.title.bn ||
        "Untitled Course"
      );
    }
    return course.title || "Untitled Course";
  };

  // Helper function to get current instructor based on language
  const getCurrentInstructor = (course) => {
    if (typeof course.instructor === "object") {
      return (
        course.instructor[languageCode] ||
        course.instructor.en ||
        course.instructor.bn ||
        "Instructor"
      );
    }
    return course.instructor || "Instructor";
  };

  if (loading) {
    return (
      <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
              {t.loading}
            </p>
          </div>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div>
          </div>
        </div>
      </section>
    );
  }

  if (error && programs.length === 0) {
    return (
      <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-red-500">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (programs.length === 0) {
    return (
      <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
              {t.noPrograms}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const currentCourse = programs[currentProgram];
  const currentTitle = getCurrentTitle(currentCourse);
  const currentInstructor = getCurrentInstructor(currentCourse);

  return (
    <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
            {t.sectionTitle}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
            {t.sectionDescription}
          </p>
        </div>

        {/* Program Display */}
        <div className="max-w-6xl mx-auto">
          {/* Main Program Card */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-lg overflow-hidden">
            <div className="flex flex-col lg:flex-row">
              {/* Image Section */}
              <div className="lg:w-2/5 relative">
                <img
                  src={currentCourse.image}
                  alt={currentTitle}
                  className="w-full h-64 lg:h-full object-cover"
                  onError={(e) => {
                    e.target.src =
                      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80";
                  }}
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg">
                  <span className="text-sm font-semibold text-green-700">
                    {currentCourse.type === "live"
                      ? t.liveProgram
                      : t.featuredProgram}
                  </span>
                </div>
                {currentCourse.category && (
                  <div className="absolute bottom-4 left-4 bg-green-600 text-white px-3 py-1 rounded-lg text-sm font-medium">
                    {currentCourse.category}
                  </div>
                )}
              </div>

              {/* Content Section */}
              <div className="lg:w-3/5 p-6 md:p-8">
                <h3 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800 mb-3">
                  {currentTitle}
                </h3>

                {currentInstructor && (
                  <p className="text-gray-700 mb-2 text-sm md:text-base">
                    <span className="font-semibold">
                      {languageKey === "Bangla"
                        ? "প্রশিক্ষক: "
                        : languageKey === "Arabic"
                          ? "المدرب: "
                          : "Instructor: "}
                    </span>
                    {currentInstructor}
                  </p>
                )}

                <p className="text-gray-600 mb-6 text-sm md:text-base leading-relaxed">
                  {currentCourse.description}
                </p>

                {/* Program Details */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <FaClock className="text-green-600" />
                      <span className="text-xs font-medium text-gray-500">
                        {t.duration}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-gray-800">
                      {currentCourse.duration}
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <FaUsers className="text-green-600" />
                      <span className="text-xs font-medium text-gray-500">
                        {t.status}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-gray-800">
                      {currentCourse.participants}
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg shadow-sm col-span-2 md:col-span-1">
                    <div className="flex items-center gap-2 mb-2">
                      <FaCalendarAlt className="text-green-600" />
                      <span className="text-xs font-medium text-gray-500">
                        {t.availability}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-gray-800">
                      {currentCourse.startDate}
                    </div>
                  </div>
                </div>

                {/* Price Information */}
                {currentCourse.price && (
                  <div className="mb-6 p-4 bg-white rounded-lg shadow-sm">
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium text-gray-500">
                        {t.price}:
                      </span>
                      {currentCourse.discountPrice ? (
                        <>
                          <span className="text-lg font-bold text-green-600">
                            {currentCourse.discountPrice}৳
                          </span>
                          <span className="text-sm line-through text-gray-400">
                            {currentCourse.price}৳
                          </span>
                        </>
                      ) : (
                        <span className="text-lg font-bold text-gray-800">
                          {currentCourse.price}৳
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleEnroll}
                    className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow hover:shadow-lg transition"
                  >
                    {currentCourse.videoLink ? t.watchPreview : t.enrollNow}
                  </button>
                  <button
                    onClick={handleDetails}
                    className="flex-1 px-6 py-3 bg-white border border-green-600 text-green-600 hover:bg-green-50 font-semibold rounded-lg transition"
                  >
                    {t.programDetails}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation and Program List */}
          <div className="flex flex-col md:flex-row items-center justify-between mt-8 gap-4">
            {/* Navigation Buttons */}
            <div className="flex gap-3">
              <button
                onClick={prevProgram}
                disabled={programs.length === 0}
                className="p-3 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextProgram}
                disabled={programs.length === 0}
                className="p-3 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Program Indicators */}
            <div className="flex gap-2">
              {programs.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentProgram(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentProgram
                      ? "w-8 bg-green-600"
                      : "w-3 bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              ))}
            </div>

            {/* Program Counter */}
            <div className="text-gray-600 font-medium">
              {t.program} {programs.length > 0 ? currentProgram + 1 : 0} {t.of}{" "}
              {programs.length}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
