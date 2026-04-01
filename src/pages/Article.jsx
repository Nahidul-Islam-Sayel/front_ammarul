import { useContext, useEffect, useState } from "react";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaFilter,
  FaHome,
  FaSearch,
  FaSort,
  FaTag,
  FaTimes,
  FaUser,
} from "react-icons/fa";
import { RiArticleLine } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import { userContext } from "../App";

const Article = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showFullArticle, setShowFullArticle] = useState(false);
  const [categories, setCategories] = useState([]);
  const articlesPerPage = 9;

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

  // ------------------- FETCH ARTICLES -------------------
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          "https://api.ammarulhoque.com/SingUpAdmin/blogs",
        );
        if (!res.ok) throw new Error("Network response was not ok");
        const data = await res.json();
        setArticles(data);

        const uniqueCategories = [
          "All",
          ...new Set(data.map((article) => article.category).filter(Boolean)),
        ];
        setCategories(uniqueCategories);
      } catch (error) {
        console.error("Failed to fetch articles", error);
        setError("Failed to load articles.");
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  // ------------------- UTILITIES -------------------
  const renderHTML = (htmlString) => {
    if (!htmlString) return { __html: "" };
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlString;
    const cleanHTML = tempDiv.innerHTML
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/on\w+="[^"]*"/g, "")
      .replace(/javascript:/gi, "");
    return { __html: cleanHTML };
  };

  const extractTextFromHTML = (htmlString, maxLength = 200) => {
    if (!htmlString) return "";
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlString;
    let text = tempDiv.textContent || tempDiv.innerText || "";
    text = text.replace(/\s+/g, " ").trim();
    if (text.length > maxLength) text = text.substring(0, maxLength) + "...";
    return text;
  };

  const calculateReadingTime = (content) => {
    const wordsPerMinute = 200;
    const text = extractTextFromHTML(content);
    const words = text.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / wordsPerMinute));
    return minutes;
  };

  const handleReadFullArticle = (article) => {
    setSelectedArticle(article);
    setShowFullArticle(true);
    document.body.style.overflow = "hidden";
  };

  const handleCloseFullArticle = () => {
    setShowFullArticle(false);
    setSelectedArticle(null);
    document.body.style.overflow = "auto";
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(
        languageCode === "bn"
          ? "bn-BD"
          : languageCode === "ar"
            ? "ar-SA"
            : "en-US",
        {
          year: "numeric",
          month: "long",
          day: "numeric",
          weekday: languageCode === "ar" ? "long" : undefined,
        },
      );
    } catch (e) {
      return dateString || "Date not available";
    }
  };

  // texts object
  const texts = {
    Bangla: {
      sectionTitle: "সকল লেখা",
      searchPlaceholder: "লেখা খুঁজুন...",
      readFull: "সম্পূর্ণ লেখা দেখুন",
      estimatedRead: "পড়ার সময়",
      errorMessage: "লেখা লোড করতে সমস্যা হচ্ছে।",
      noResults: "কোন ফলাফল পাওয়া যায়নি",
      collection: "সকল লেখার সংগ্রহ",
      loading: "লেখা লোড হচ্ছে...",
      allArticles: "সকল লেখা",
      filter: "ফিল্টার",
      sort: "সাজান",
      newest: "নতুনতম",
      oldest: "পুরনোতম",
      trending: "ট্রেন্ডিং",
      readingTime: "পড়ার সময়",
      author: "লেখক",
      published: "প্রকাশিত",
      categories: "বিভাগ",
      clearFilters: "ফিল্টার সরান",
      page: "পৃষ্ঠা",
      of: "এর",
      previous: "পূর্ববর্তী",
      next: "পরবর্তী",
      goToHome: "হোমে যান",
      close: "বন্ধ করুন",
      fullArticle: "সম্পূর্ণ লেখা",
      backToArticles: "লেখায় ফিরে যান",
    },
    English: {
      sectionTitle: "All Articles",
      searchPlaceholder: "Search articles...",
      readFull: "Read Full Article",
      estimatedRead: "Read Time",
      errorMessage: "Failed to load articles.",
      noResults: "No articles found",
      collection: "Complete Article Collection",
      loading: "Loading articles...",
      allArticles: "All Articles",
      filter: "Filter",
      sort: "Sort",
      newest: "Newest",
      oldest: "Oldest",
      trending: "Trending",
      readingTime: "Reading Time",
      author: "Author",
      published: "Published",
      categories: "Categories",
      clearFilters: "Clear Filters",
      page: "Page",
      of: "of",
      previous: "Previous",
      next: "Next",
      goToHome: "Go to Home",
      close: "Close",
      fullArticle: "Full Article",
      backToArticles: "Back to Articles",
    },
    Arabic: {
      sectionTitle: "جميع المقالات",
      searchPlaceholder: "ابحث عن مقالات...",
      readFull: "اقرأ المقال كاملاً",
      estimatedRead: "وقت القراءة",
      errorMessage: "فشل في تحميل المقالات.",
      noResults: "لم يتم العثور على مقالات",
      collection: "المجموعة الكاملة للمقالات",
      loading: "جاري تحميل المقالات...",
      allArticles: "جميع المقالات",
      filter: "تصفية",
      sort: "ترتيب",
      newest: "الأحدث",
      oldest: "الأقدم",
      trending: "الأكثر انتشارًا",
      readingTime: "وقت القراءة",
      author: "المؤلف",
      published: "نشر",
      categories: "الفئات",
      clearFilters: "مسح الفلاتر",
      page: "صفحة",
      of: "من",
      previous: "السابق",
      next: "التالي",
      goToHome: "اذهب إلى الرئيسية",
      close: "إغلاق",
      fullArticle: "المقال الكامل",
      backToArticles: "العودة إلى المقالات",
    },
  };

  const t = texts[languageKey] || texts.English;

  // ------------------- SORT / FILTER / PAGINATION -------------------
  const sortedArticles = [...articles].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return (
          new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)
        );
      case "oldest":
        return (
          new Date(a.createdAt || a.date) - new Date(b.createdAt || b.date)
        );
      case "trending":
        return (b.views || 0) - (a.views || 0);
      default:
        return 0;
    }
  });

  const filteredArticles = sortedArticles.filter((article) => {
    if (!searchQuery.trim() && activeCategory === "All") return true;

    const title =
      article.title?.[
        languageKey === "Bangla" ? "bn" : languageKey === "Arabic" ? "ar" : "en"
      ] ||
      article.title ||
      "";

    const content =
      article.content?.[
        languageKey === "Bangla" ? "bn" : languageKey === "Arabic" ? "ar" : "en"
      ] ||
      article.content ||
      "";

    const query = searchQuery.toLowerCase();

    const matchesSearch =
      searchQuery.trim() === "" ||
      title.toLowerCase().includes(query) ||
      extractTextFromHTML(content).toLowerCase().includes(query);

    const matchesCategory =
      activeCategory === "All" || article.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredArticles.length / articlesPerPage);
  const indexOfLastArticle = currentPage * articlesPerPage;
  const indexOfFirstArticle = indexOfLastArticle - articlesPerPage;
  const currentArticles = filteredArticles.slice(
    indexOfFirstArticle,
    indexOfLastArticle,
  );

  // Sort selector component
  const SortSelector = () => (
    <div className="flex items-center space-x-2">
      <FaSort className="text-gray-600" />
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="bg-white border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004225] text-gray-700 font-medium"
      >
        <option value="newest">{t.newest}</option>
        <option value="oldest">{t.oldest}</option>
        <option value="trending">{t.trending}</option>
      </select>
    </div>
  );

  // ----------- RENDER STATES: loading / error -----------
  if (loading) {
    return (
      <div
        className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex justify-center items-center"
        style={{
          backgroundImage:
            "radial-gradient(at 40% 20%, rgba(0, 66, 37, 0.05) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(0, 66, 37, 0.05) 0px, transparent 50%)",
        }}
      >
        <div className="text-center bg-white/80 p-12 rounded-2xl shadow-2xl backdrop-blur-sm max-w-md w-full mx-4">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-[#004225] to-emerald-600 rounded-full animate-pulse"></div>
            <RiArticleLine className="absolute inset-0 m-auto text-white text-3xl" />
          </div>
          <p className="text-gray-700 text-lg font-medium">{t.loading}</p>
          <div className="mt-6 w-48 h-1 bg-gradient-to-r from-[#004225] via-emerald-500 to-[#004225] mx-auto rounded-full animate-[pulse_2s_ease-in-out_infinite]"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center"
        style={{
          backgroundImage:
            "radial-gradient(at 40% 20%, rgba(0, 66, 37, 0.05) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(0, 66, 37, 0.05) 0px, transparent 50%)",
        }}
      >
        <div className="text-center bg-white/90 p-12 rounded-2xl shadow-2xl backdrop-blur-sm max-w-md w-full mx-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.5 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <p className="text-gray-800 text-xl font-semibold mb-4">
            {t.errorMessage}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-[#004225] to-emerald-700 text-white rounded-lg hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 font-medium"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // --------------- MAIN UI ---------------
  return (
    <>
      <div
        className="min-h-screen bg-gradient-to-b from-gray-50 to-white"
        style={{
          backgroundImage:
            "radial-gradient(at 40% 20%, rgba(0, 66, 37, 0.05) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(0, 66, 37, 0.05) 0px, transparent 50%)",
        }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#004225] via-emerald-800 to-[#004225] text-white py-8 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
              <div className="mb-6 md:mb-0">
                <div className="flex items-center space-x-3 mb-4">
                  <button
                    onClick={() => navigate("/")}
                    className="p-3 bg-white/20 rounded-xl backdrop-blur-sm hover:bg-white/30 transition-colors"
                    title={t.goToHome}
                  >
                    <FaHome className="text-xl" />
                  </button>
                  <div>
                    <h1 className="text-4xl md:text-5xl font-bold">
                      {t.sectionTitle}
                    </h1>
                    <p className="text-emerald-100 mt-2">
                      {t.collection} • {articles.length}{" "}
                      {languageKey === "Bangla"
                        ? "লেখা"
                        : languageKey === "Arabic"
                          ? "مقالات"
                          : "articles"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <SortSelector />
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
              <div className="relative">
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-white/30 bg-white/20 backdrop-blur-sm text-white placeholder-white/70 shadow-lg"
                />
                <FaSearch className="absolute left-5 top-1/2 transform -translate-y-1/2 text-white/70" />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="text-xs px-3 py-1 bg-white/20 rounded-full">
                    {filteredArticles.length}{" "}
                    {languageKey === "Bangla"
                      ? "লেখা"
                      : languageKey === "Arabic"
                        ? "مقالات"
                        : "articles"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
          {/* Categories & Filters */}
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <FaFilter className="text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-700">
                  {t.categories}
                </h3>
              </div>
              {(searchQuery || activeCategory !== "All") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("All");
                  }}
                  className="text-sm text-gray-600 hover:text-[#004225] flex items-center space-x-1"
                >
                  <FaTimes />
                  <span>{t.clearFilters}</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setActiveCategory(category);
                    setCurrentPage(1);
                  }}
                  className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 transform hover:-translate-y-0.5 flex items-center space-x-2 ${
                    activeCategory === category
                      ? "bg-gradient-to-r from-[#004225] to-emerald-700 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-gray-50 shadow-md border border-gray-200"
                  }`}
                >
                  <FaTag className="text-xs" />
                  <span>{category}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Articles Grid */}
          {currentArticles.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center">
                <RiArticleLine className="text-4xl text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-700 mb-3">
                {t.noResults}
              </h3>
              <p className="text-gray-500 mb-6">
                Try a different search term or category
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                  setCurrentPage(1);
                }}
                className="px-6 py-3 bg-gradient-to-r from-[#004225] to-emerald-700 text-white rounded-lg hover:shadow-lg transition-all duration-300"
              >
                Show All Articles
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentArticles.map((article, index) => {
                  const articleTitle =
                    article.title?.[
                      languageKey === "Bangla"
                        ? "bn"
                        : languageKey === "Arabic"
                          ? "ar"
                          : "en"
                    ] ||
                    article.title ||
                    "Untitled";
                  const articleContent =
                    article.content?.[
                      languageKey === "Bangla"
                        ? "bn"
                        : languageKey === "Arabic"
                          ? "ar"
                          : "en"
                    ] ||
                    article.content ||
                    "";
                  const readingTime = calculateReadingTime(articleContent);

                  return (
                    <div
                      key={article._id || index}
                      className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden h-full flex flex-col relative"
                    >
                      {article.image && (
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={`https://api.ammarulhoque.com${article.image}`}
                            alt={articleTitle}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              e.target.style.display = "none";
                              e.target.parentElement.classList.add("hidden");
                            }}
                          />
                          <div className="absolute top-3 left-3">
                            <span className="px-3 py-1 bg-[#004225] text-white text-xs rounded-full">
                              {article.category || "General"}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="p-6 flex-1 flex flex-col">
                        <div className="mb-4">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#004225] transition-colors mb-3 line-clamp-2">
                            {articleTitle}
                          </h3>
                          <div className="text-gray-600 mb-4 line-clamp-3 text-sm">
                            <div
                              dangerouslySetInnerHTML={renderHTML(
                                extractTextFromHTML(articleContent, 150),
                              )}
                            />
                          </div>
                        </div>

                        <div className="mt-auto">
                          <div className="flex items-center justify-between mb-4 text-sm text-gray-500">
                            <div className="flex items-center space-x-4">
                              <span className="flex items-center space-x-1">
                                <FaCalendarAlt />
                                <span>
                                  {formatDate(
                                    article.createdAt || article.date,
                                  )}
                                </span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <FaClock />
                                <span>
                                  {readingTime} {t.readingTime}
                                </span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              {article.author && (
                                <span className="flex items-center space-x-1 text-sm text-gray-600">
                                  <FaUser className="text-gray-400" />
                                  <span>{article.author}</span>
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() => handleReadFullArticle(article)}
                              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-[#004225] to-emerald-700 text-white text-sm rounded-lg hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 group/btn"
                            >
                              {t.readFull}
                              <FaArrowRight className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    {t.page} {currentPage} {t.of} {totalPages} •{" "}
                    {filteredArticles.length}{" "}
                    {languageKey === "Bangla"
                      ? "লেখা"
                      : languageKey === "Arabic"
                        ? "مقالات"
                        : "articles"}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                      className={`p-2 rounded-lg border ${
                        currentPage === 1
                          ? "border-gray-300 text-gray-400 cursor-not-allowed"
                          : "border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-[#004225] hover:text-[#004225]"
                      } transition-colors`}
                    >
                      <FaChevronLeft />
                    </button>

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) pageNum = i + 1;
                      else if (currentPage <= 3) pageNum = i + 1;
                      else if (currentPage >= totalPages - 2)
                        pageNum = totalPages - 4 + i;
                      else pageNum = currentPage - 2 + i;

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-10 h-10 rounded-lg transition-all duration-300 ${
                            currentPage === pageNum
                              ? "bg-gradient-to-r from-[#004225] to-emerald-700 text-white shadow-lg"
                              : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={currentPage === totalPages}
                      className={`p-2 rounded-lg border ${
                        currentPage === totalPages
                          ? "border-gray-300 text-gray-400 cursor-not-allowed"
                          : "border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-[#004225] hover:text-[#004225]"
                      } transition-colors`}
                    >
                      <FaChevronRight />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Statistics */}
          <div className="mt-16 pt-8 border-t border-gray-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md">
                <div className="text-3xl font-bold text-[#004225] mb-2">
                  {articles.length}
                </div>
                <div className="text-gray-600">{t.allArticles}</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md">
                <div className="text-3xl font-bold text-emerald-600 mb-2">
                  {Math.max(0, categories.length - 1)}
                </div>
                <div className="text-gray-600">{t.categories}</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md">
                <div className="text-3xl font-bold text-emerald-500 mb-2">
                  {Math.round(
                    articles.reduce((acc, article) => {
                      const content =
                        article.content?.[
                          languageKey === "Bangla"
                            ? "bn"
                            : languageKey === "Arabic"
                              ? "ar"
                              : "en"
                        ] || "";
                      return (
                        acc +
                        extractTextFromHTML(content)
                          .split(/\s+/)
                          .filter(Boolean).length
                      );
                    }, 0) / 1000,
                  )}
                  K+
                </div>
                <div className="text-gray-600">Words Written</div>
              </div>
              <div className="text-center p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md">
                <div className="text-3xl font-bold text-emerald-400 mb-2">
                  {new Set(articles.map((a) => a.author).filter(Boolean)).size}
                </div>
                <div className="text-gray-600">{t.author}s</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Article Modal */}
      {showFullArticle && selectedArticle && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleCloseFullArticle}
          />
          <div className="relative min-h-screen py-12 px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="sticky top-0 z-10 bg-gradient-to-r from-[#004225] to-emerald-800 text-white p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={handleCloseFullArticle}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        title={t.close}
                      >
                        <FaTimes className="text-xl" />
                      </button>
                      <h2 className="text-2xl font-bold">{t.fullArticle}</h2>
                    </div>
                  </div>
                </div>

                <div className="p-8 max-h-[80vh] overflow-y-auto">
                  <div className="mb-8">
                    <div className="flex items-center space-x-2 mb-4">
                      <span className="px-4 py-1 bg-[#004225]/10 text-[#004225] rounded-full text-sm">
                        {selectedArticle.category || "General"}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDate(
                          selectedArticle.createdAt || selectedArticle.date,
                        )}
                      </span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                      {selectedArticle.title?.[
                        languageKey === "Bangla"
                          ? "bn"
                          : languageKey === "Arabic"
                            ? "ar"
                            : "en"
                      ] || selectedArticle.title}
                    </h1>

                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-10 h-10 bg-gradient-to-r from-[#004225] to-emerald-700 rounded-full flex items-center justify-center text-white font-bold">
                            {selectedArticle.author?.[0] || "A"}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {selectedArticle.author || "Anonymous"}
                            </div>
                            <div className="text-sm text-gray-500">
                              {t.author}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <FaClock />
                          <span>
                            {calculateReadingTime(selectedArticle.content)}{" "}
                            {t.readingTime}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedArticle.image && (
                    <div className="mb-8 rounded-2xl overflow-hidden">
                      <img
                        src={`https://api.ammarulhoque.com${selectedArticle.image}`}
                        alt={selectedArticle.title}
                        className="w-full h-auto max-h-[400px] object-cover"
                      />
                    </div>
                  )}

                  <div
                    className="prose prose-lg max-w-none article-content"
                    dangerouslySetInnerHTML={renderHTML(
                      selectedArticle.content?.[
                        languageKey === "Bangla"
                          ? "bn"
                          : languageKey === "Arabic"
                            ? "ar"
                            : "en"
                      ] || selectedArticle.content,
                    )}
                  />

                  <div className="mt-12 pt-8 border-t border-gray-200">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={handleCloseFullArticle}
                          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          {t.backToArticles}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Styles */}
      <style jsx global>{`
        .article-content {
          font-size: 1.125rem;
          line-height: 1.8;
          color: #374151;
        }
        .article-content h1,
        .article-content h2,
        .article-content h3,
        .article-content h4,
        .article-content h5,
        .article-content h6 {
          color: #004225;
          margin-top: 2rem;
          margin-bottom: 1rem;
          font-weight: 700;
        }
        .article-content h1 {
          font-size: 2.25rem;
          border-bottom: 2px solid #004225;
          padding-bottom: 0.5rem;
        }
        .article-content h2 {
          font-size: 1.875rem;
        }
        .article-content h3 {
          font-size: 1.5rem;
        }
        .article-content strong {
          font-weight: 600;
          color: #004225;
        }
        .article-content p {
          margin-bottom: 1.5rem;
        }
        .article-content ul,
        .article-content ol {
          margin-bottom: 1.5rem;
          padding-left: 1.5rem;
        }
        .article-content li {
          margin-bottom: 0.5rem;
        }
        .article-content blockquote {
          border-left: 4px solid #004225;
          padding-left: 1.5rem;
          margin: 2rem 0;
          font-style: italic;
          color: #4b5563;
        }
        .article-content a {
          color: #004225;
          text-decoration: underline;
          transition: color 0.2s;
        }
        .article-content a:hover {
          color: #0a255c;
        }
        .article-content img {
          max-width: 100%;
          height: auto;
          border-radius: 0.75rem;
          margin: 1.5rem 0;
        }
        .article-content code {
          background-color: #f3f4f6;
          padding: 0.25rem 0.5rem;
          border-radius: 0.25rem;
          font-family: monospace;
        }
        .article-content pre {
          background-color: #1f2937;
          color: #f9fafb;
          padding: 1rem;
          border-radius: 0.5rem;
          overflow-x: auto;
          margin: 1.5rem 0;
        }
        .article-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.5rem 0;
        }
        .article-content th,
        .article-content td {
          border: 1px solid #d1d5db;
          padding: 0.75rem;
          text-align: left;
        }
        .article-content th {
          background-color: #004225;
          color: white;
        }
        .article-content tr:nth-child(even) {
          background-color: #f9fafb;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .overflow-y-auto {
          scrollbar-width: thin;
          scrollbar-color: #004225 #f1f1f1;
        }
        .overflow-y-auto::-webkit-scrollbar {
          width: 8px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #004225;
          border-radius: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #0a255c;
        }
      `}</style>
    </>
  );
};

export default Article;
