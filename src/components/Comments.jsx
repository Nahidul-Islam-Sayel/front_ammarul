import axios from "axios";
import { useContext, useEffect, useState } from "react";
import {
  FaChevronLeft,
  FaChevronRight,
  FaCommentDots,
  FaMars,
  FaPlus,
  FaQuoteLeft,
  FaStar,
  FaUserCircle,
  FaVenus,
} from "react-icons/fa";
import { userContext } from "../App";

export default function CommentsSlider() {
  const [current, setCurrent] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    comment: "",
    gender: "Female",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  // Multi-language texts for STATIC UI only
  const texts = {
    Bangla: {
      badge: "প্রশংসাপত্র",
      sectionTitle: "রিভিউসমূহ",
      sectionDescription:
        "শিক্ষার্থী এবং অংশগ্রহণকারীদের তাদের শেখার যাত্রা সম্পর্কে শুনুন",
    },
    English: {
      badge: "TESTIMONIALS",
      sectionTitle: "What People Say",
      sectionDescription:
        "Hear from students and participants about their learning journey",
    },
    Arabic: {
      badge: "الشهادات",
      sectionTitle: "ما يقوله الناس",
      sectionDescription: "استمع من الطلاب والمشاركين عن رحلتهم التعليمية",
    },
  };

  const t = texts[languageKey] || texts.English;

  // Fetch reviews from backend
  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/SingUpAdmin/reviews`);

      // Use the backend data directly (no image transformation needed)
      const transformedReviews = response.data.map((review) => {
        // Format date
        const formatDate = (dateString) => {
          if (!dateString) return "Recently";
          const date = new Date(dateString);
          const now = new Date();
          const diffTime = Math.abs(now - date);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays < 1) return "Today";
          if (diffDays === 1) return "Yesterday";
          if (diffDays < 7) return `${diffDays} days ago`;
          if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
          if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
          return `${Math.floor(diffDays / 365)} years ago`;
        };

        return {
          id: review._id,
          name: review.name || "Anonymous",
          comment: review.comment || "No comment available",
          rating: 5,
          date: formatDate(review.createdAt),
          gender: review.gender || "Male",
        };
      });

      setReviews(transformedReviews);
      setError(null);
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setError("Failed to load testimonials. Please try again later.");

      // Fallback to static data
      setReviews([
        {
          id: 1,
          name: "Mohammed Al-Hassan",
          comment:
            "This program completely changed the way I think and approach knowledge. The methodology is deep, clear, and very well structured.",
          rating: 5,
          date: "2 weeks ago",
          gender: "Male",
        },
        {
          id: 2,
          name: "Sara Mahmoud",
          comment:
            "The content helped me build a solid intellectual foundation and answer many questions I struggled with for years.",
          rating: 5,
          date: "3 weeks ago",
          gender: "Female",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const nextComment = () => {
    if (reviews.length === 0) return;
    setCurrent((prev) => (prev + 1) % reviews.length);
  };

  const prevComment = () => {
    if (reviews.length === 0) return;
    setCurrent((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.comment.trim()) {
      alert("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      await axios.post(`${API_BASE_URL}/SingUpAdmin/reviews`, {
        name: formData.name,
        comment: formData.comment,
        gender: formData.gender,
      });

      // Reset form
      setFormData({ name: "", comment: "", gender: "Female" });
      setShowForm(false);

      // Refresh reviews
      await fetchReviews();

      // Show success message
      alert("Thank you for sharing your experience!");
    } catch (err) {
      console.error("Error submitting review:", err);
      alert("Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 rounded-full mb-4">
              <FaQuoteLeft className="text-yellow-600" />
              <span className="text-sm font-semibold text-yellow-700">
                {t.badge}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
              Loading testimonials...
            </p>
          </div>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div>
          </div>
        </div>
      </section>
    );
  }

  // Render error state
  if (error && reviews.length === 0) {
    return (
      <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 rounded-full mb-4">
              <FaQuoteLeft className="text-yellow-600" />
              <span className="text-sm font-semibold text-yellow-700">
                {t.badge}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-red-500">{error}</p>
            <button
              onClick={fetchReviews}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Render no reviews state
  if (reviews.length === 0) {
    return (
      <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 rounded-full mb-4">
              <FaQuoteLeft className="text-yellow-600" />
              <span className="text-sm font-semibold text-yellow-700">
                {t.badge}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
              No testimonials yet. Be the first to share your experience!
            </p>
          </div>

          <div className="max-w-md mx-auto">
            <button
              onClick={() => setShowForm(true)}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition"
            >
              <FaPlus /> Share Your Experience
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-16 bg-white" dir={isRTL ? "rtl" : "ltr"}>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-50 rounded-full mb-4">
            <FaQuoteLeft className="text-yellow-600" />
            <span className="text-sm font-semibold text-yellow-700">
              {t.badge}
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
            {t.sectionTitle}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
            {t.sectionDescription}
          </p>
        </div>

        {/* Comments Slider */}
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Navigation Arrows */}
            {reviews.length > 1 && (
              <>
                <button
                  onClick={prevComment}
                  disabled={current === 0}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-8 z-10 p-3 rounded-full bg-white shadow-lg text-gray-600 hover:text-green-600 hover:bg-green-50 transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <FaChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
                </button>

                <button
                  onClick={nextComment}
                  disabled={current === reviews.length - 1}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-8 z-10 p-3 rounded-full bg-white shadow-lg text-gray-600 hover:text-green-600 hover:bg-green-50 transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <FaChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                </button>
              </>
            )}

            {/* Comments Display */}
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${current * 100}%)` }}
              >
                {reviews.map((item) => (
                  <div key={item.id} className="w-full flex-shrink-0 px-2">
                    <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-lg p-6 md:p-8">
                      {/* Quote Icon */}
                      <div className="mb-6">
                        <FaQuoteLeft className="w-8 h-8 md:w-10 md:h-10 text-green-600 opacity-20" />
                      </div>

                      {/* User Info with icon (no image) */}
                      <div className="flex items-center gap-4 mb-6">
                        <div className="relative">
                          <FaUserCircle className="text-4xl text-blue-400" />
                          <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1">
                            {item.gender === "Female" ? (
                              <FaVenus className="text-pink-500 text-xs" />
                            ) : (
                              <FaMars className="text-blue-500 text-xs" />
                            )}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800 text-sm md:text-base">
                            {item.name}
                          </h4>
                          <p className="text-gray-400 text-xs mt-1">
                            {item.date}
                          </p>
                        </div>
                      </div>

                      {/* Comment Text */}
                      <div className="relative">
                        <FaCommentDots className="absolute -left-2 -top-2 text-gray-300 text-xl" />
                        <p className="text-gray-600 italic text-base md:text-lg mb-6 md:mb-8 leading-relaxed pl-4">
                          "{item.comment}"
                        </p>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <FaStar
                            key={i}
                            className="w-4 h-4 md:w-5 md:h-5 text-yellow-500"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Indicators */}
          <div className="flex flex-col md:flex-row items-center justify-between mt-8 gap-4">
            {/* Dots */}
            {reviews.length > 1 && (
              <div className="flex gap-2">
                {reviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrent(index)}
                    className={`h-2 rounded-full transition-all ${
                      index === current
                        ? "w-8 bg-green-600"
                        : "w-3 bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Counter */}
            <div className="text-gray-600 font-medium text-sm md:text-base">
              {current + 1} / {reviews.length}
            </div>

            {/* Add Review Button */}
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-6 py-2 bg-green-50 hover:bg-green-100 text-green-700 font-medium rounded-lg transition text-sm md:text-base"
            >
              <FaPlus /> Share Your Experience
            </button>
          </div>
        </div>
      </div>

      {/* Review Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">
                Share Your Experience
              </h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
                disabled={isSubmitting}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitReview}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter your name"
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Comment *
                  </label>
                  <textarea
                    name="comment"
                    value={formData.comment}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Share your experience..."
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="gender"
                        value="Male"
                        checked={formData.gender === "Male"}
                        onChange={handleInputChange}
                        className="mr-2"
                        disabled={isSubmitting}
                      />
                      <span className="flex items-center gap-1">
                        <FaMars className="text-blue-500" /> Male
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="gender"
                        value="Female"
                        checked={formData.gender === "Female"}
                        onChange={handleInputChange}
                        className="mr-2"
                        disabled={isSubmitting}
                      />
                      <span className="flex items-center gap-1">
                        <FaVenus className="text-pink-500" /> Female
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
