import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { FaBookOpen, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import { userContext } from "../App";

export default function Books() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [books, setBooks] = useState([]);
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
      badge: "প্রকাশনা",
      sectionTitle: "বইসমূহ",
      sectionDescription:
        "ইসলামী শিক্ষার বিভিন্ন দিক কভার করে অন্তর্দৃষ্টিপূর্ণ বইয়ের সংগ্রহ অন্বেষণ করুন",
      viewAllBooks: "সব বই দেখুন",
    },
    English: {
      badge: "PUBLICATIONS",
      sectionTitle: "Featured Books",
      sectionDescription:
        "Explore the collection of insightful books covering various aspects of Islamic scholarship",
      viewAllBooks: "View All Books",
    },
    Arabic: {
      badge: "المنشورات",
      sectionTitle: "الكتب المميزة",
      sectionDescription:
        "استكشف مجموعة من الكتب الثاقبة التي تغطي جوانب مختلفة من المنح الإسلامية",
      viewAllBooks: "عرض جميع الكتب",
    },
  };

  const t = texts[languageKey] || texts.English;

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/SingUpAdmin/get-books`);

      // Transform the API data to match the component's expected format
      const transformedBooks = response.data.map((book, index) => ({
        id: book._id || index + 1,
        title: book.title || "Untitled Book",
        author: "Ammarul Hoque", // You can add author field to your backend if needed
        description: `Explore this insightful publication on Islamic scholarship${
          book.description ? ": " + book.description : ""
        }`,
        pages: 250 + index * 20, // Default pages calculation - you can add this to backend
        // year: 2023 + (index % 2), // Default year calculation - you can add this to backend
        image: book.image
          ? `${API_BASE_URL}${book.image}`
          : `https://ahmadalsayed.net/_next/image?url=%2Fbooks%2Fcovers%2F${
              (index % 4) + 1
            }.png&w=1920&q=75`,
        link: book.link || "#", // Link to read/download the book
        originalData: book, // Keep original data for reference
      }));

      setBooks(transformedBooks);
      setError(null);
    } catch (err) {
      console.error("Error fetching books:", err);
      setError("Failed to load books. Please try again later.");

      // Fallback to static data if API fails
      setBooks([
        {
          id: 1,
          title: "The Reform Methodology",
          author: "Ammarul Hoque",
          description:
            "A comprehensive guide to understanding and applying reform principles in contemporary society.",
          pages: 320,
          year: 2023,
          image:
            "https://ahmadalsayed.net/_next/image?url=%2Fbooks%2Fcovers%2F1.png&w=1920&q=75",
          link: "#",
        },
        {
          id: 2,
          title: "Understanding Revelation",
          author: "Ammarul Hoque",
          description:
            "Deep insights into the divine revelation and its application in modern life.",
          pages: 280,
          year: 2022,
          image:
            "https://ahmadalsayed.net/_next/image?url=%2Fbooks%2Fcovers%2F2.png&w=1920&q=75",
          link: "#",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const booksPerPage = () => {
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 1024) return 4;
      if (window.innerWidth >= 768) return 3;
    }
    return 1;
  };

  const [perPage, setPerPage] = useState(booksPerPage());

  useEffect(() => {
    const handleResize = () => {
      setPerPage(booksPerPage());
    };

    if (typeof window !== "undefined") {
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const nextSlide = () => {
    if (currentIndex < books.length - perPage) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleReadMore = (bookLink) => {
    if (bookLink && bookLink !== "#") {
      window.open(bookLink, "_blank");
    } else {
      alert("Book link not available");
    }
  };

  const handleViewAllBooks = () => {
    // Navigation handled by Link component
  };

  if (loading) {
    return (
      <section
        className="py-12 md:py-16 bg-gray-50"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full mb-4">
              <FaBookOpen className="text-green-600" />
              <span className="text-sm font-semibold text-green-700">
                {t.badge}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
              Loading books...
            </p>
          </div>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div>
          </div>
        </div>
      </section>
    );
  }

  if (error && books.length === 0) {
    return (
      <section
        className="py-12 md:py-16 bg-gray-50"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full mb-4">
              <FaBookOpen className="text-green-600" />
              <span className="text-sm font-semibold text-green-700">
                {t.badge}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-red-500 max-w-2xl mx-auto">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (books.length === 0) {
    return (
      <section
        className="py-12 md:py-16 bg-gray-50"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full mb-4">
              <FaBookOpen className="text-green-600" />
              <span className="text-sm font-semibold text-green-700">
                {t.badge}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              {t.sectionTitle}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
              No books available at the moment. Please check back later.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-16 bg-gray-50" dir={isRTL ? "rtl" : "ltr"}>
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full mb-4">
            <FaBookOpen className="text-green-600" />
            <span className="text-sm font-semibold text-green-700">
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

        {/* Books Slider */}
        <div className="relative">
          {/* Navigation Arrows */}
          {books.length > perPage && (
            <>
              <button
                onClick={prevSlide}
                disabled={currentIndex === 0}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 p-2 md:p-3 rounded-full bg-white shadow-lg text-green-600 hover:bg-green-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <FaChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
              </button>

              <button
                onClick={nextSlide}
                disabled={currentIndex >= books.length - perPage}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 p-2 md:p-3 rounded-full bg-white shadow-lg text-green-600 hover:bg-green-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <FaChevronRight className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </>
          )}

          {/* Books Grid */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-300 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / perPage)}%)`,
              }}
            >
              {books.map((book) => (
                <div
                  key={book.id}
                  className="px-2 flex-shrink-0"
                  style={{ width: `${100 / perPage}%` }}
                >
                  <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden h-full">
                    {/* Book Cover */}
                    <div className="relative h-48 md:h-56 overflow-hidden">
                      <img
                        src={book.image}
                        alt={book.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.src = `https://ahmadalsayed.net/_next/image?url=%2Fbooks%2Fcovers%2F${
                            (book.id % 4) + 1
                          }.png&w=1920&q=75`;
                        }}
                      />
                      {/* <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                        <span className="text-xs font-semibold text-green-700">
                          {book.year}
                        </span>
                      </div> */}
                    </div>

                    {/* Book Info */}
                    <div className="p-4">
                      <h3 className="font-bold text-gray-800 text-sm md:text-base mb-1 line-clamp-1">
                        {book.title}
                      </h3>
                      <p className="text-gray-600 text-xs md:text-sm mb-3">
                        {book.author}
                      </p>

                      <p className="text-gray-500 text-xs md:text-sm mb-4 line-clamp-2">
                        {book.description}
                      </p>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        {/* <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">
                            {book.pages} pages
                          </span>
                        </div> */}
                        <button
                          onClick={() => handleReadMore(book.link)}
                          className="px-3 py-1 md:px-4 md:py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-xs md:text-sm font-medium transition"
                        >
                          {book.link && book.link !== "#"
                            ? "Read Online"
                            : "Read More"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dots Indicator */}
        {books.length > perPage && (
          <div className="flex justify-center gap-2 mt-6 md:mt-8">
            {Array.from({ length: Math.ceil(books.length / perPage) }).map(
              (_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index * perPage)}
                  className={`h-2 rounded-full transition-all ${
                    index === Math.floor(currentIndex / perPage)
                      ? "w-6 bg-green-600"
                      : "w-2 bg-gray-300"
                  }`}
                />
              ),
            )}
          </div>
        )}

        {/* View All Button */}
        <div className="text-center mt-8 md:mt-12">
          <Link to="/books">
            <button className="px-6 md:px-8 py-3 md:py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all text-sm md:text-base">
              {t.viewAllBooks} ({books.length})
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
