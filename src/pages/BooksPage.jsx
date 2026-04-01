import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { FaBookOpen, FaExternalLinkAlt, FaSearch } from "react-icons/fa";
import { userContext } from "../App"; // Make sure this import path is correct

export default function AllBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterYear, setFilterYear] = useState("all");
  const [filteredBooks, setFilteredBooks] = useState([]);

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
        localStorage.getItem("language", toWrite);
      }
    } catch (e) {
      // ignore
    }
  }, [ctxLangValue, effectiveLang]);

  const { code: languageCode, key: languageKey } = normalizeLang(effectiveLang);
  const isRTL = languageCode === "ar";

  // Multi-language texts for the top section
  const texts = {
    Bangla: {
      allPublications: "সকল প্রকাশনা",
      browseAllBooks: "সমস্ত বই ব্রাউজ করুন",
      loadingDescription: "ইসলামিক বিদ্যার সম্পূর্ণ সংগ্রহ লোড হচ্ছে...",
      exploreDescription:
        "আমাদের অন্তর্দৃষ্টিপূর্ণ বইয়ের সম্পূর্ণ সংগ্রহ অনুসন্ধান করুন",
    },
    English: {
      allPublications: "ALL PUBLICATIONS",
      browseAllBooks: "Browse All Books",
      loadingDescription:
        "Loading our complete collection of Islamic scholarship publications...",
      exploreDescription: "Explore our complete collection of insightful books",
    },
    Arabic: {
      allPublications: "جميع المنشورات",
      browseAllBooks: "تصفح جميع الكتب",
      loadingDescription:
        "جارٍ تحميل مجموعتنا الكاملة من منشورات المنحة الإسلامية...",
      exploreDescription: "استكشف مجموعتنا الكاملة من الكتب الثاقبة",
    },
  };

  const t = texts[languageKey] || texts.English;

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    let result = books;

    if (searchTerm) {
      result = result.filter(
        (book) =>
          book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          book.author.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (filterYear !== "all") {
      result = result.filter((book) => book.year.toString() === filterYear);
    }

    setFilteredBooks(result);
  }, [books, searchTerm, filterYear]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/SingUpAdmin/get-books`);

      const transformedBooks = response.data.map((book, index) => ({
        id: book._id || index + 1,
        title: book.title || "Untitled Book",
        author: "Ammarul Hoque",
        image: book.image
          ? `${API_BASE_URL}${book.image}`
          : `https://ahmadalsayed.net/_next/image?url=%2Fbooks%2Fcovers%2F${
              (index % 4) + 1
            }.png&w=1920&q=75`,
        link: book.link || "#",
        originalData: book,
      }));

      setBooks(transformedBooks);
      setFilteredBooks(transformedBooks);
      setError(null);
    } catch (err) {
      console.error("Error fetching books:", err);
      setError("Failed to load books. Please try again later.");

      const staticBooks = Array.from({ length: 12 }, (_, index) => ({
        id: index + 1,
        title:
          index % 3 === 0
            ? "The Reform Methodology"
            : index % 3 === 1
              ? "Understanding Revelation"
              : "Wisdom in Islamic Thought",
        author: "Ammarul Hoque",
        image: `https://ahmadalsayed.net/_next/image?url=%2Fbooks%2Fcovers%2F${
          (index % 4) + 1
        }.png&w=1920&q=75`,
        link: "#",
      }));

      setBooks(staticBooks);
      setFilteredBooks(staticBooks);
    } finally {
      setLoading(false);
    }
  };

  const handleReadBook = (bookLink) => {
    if (bookLink && bookLink !== "#") {
      window.open(bookLink, "_blank");
    } else {
      alert("Book link not available");
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen bg-gray-50 py-12"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full mb-4">
              <FaBookOpen className="text-green-600" />
              <span className="text-sm font-semibold text-green-700">
                {t.allPublications}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
              {t.browseAllBooks}
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t.loadingDescription}
            </p>
          </div>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-green-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-50 py-8 md:py-12"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="container mx-auto px-4 mb-8 md:mb-12">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full mb-4">
            <FaBookOpen className="text-green-600" />
            <span className="text-sm font-semibold text-green-700">
              {t.allPublications}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
            {t.browseAllBooks}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto mb-8">
            {t.exploreDescription}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 md:p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-auto md:flex-1 max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search books by title or author..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 flex flex-col"
            >
              <div className="relative h-48 md:h-56 overflow-hidden bg-gradient-to-br from-green-50 to-blue-50">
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
              </div>

              <div className="p-5 md:p-6 flex flex-col flex-grow">
                <div className="mb-4 flex-grow">
                  <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-2 line-clamp-2">
                    {book.title}
                  </h2>
                  <p className="text-gray-600 text-sm mb-1">{book.author}</p>
                </div>

                <div className="mt-auto">
                  <button
                    onClick={() => handleReadBook(book.link)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
                  >
                    <FaExternalLinkAlt /> Read
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="container mx-auto px-4 mb-8">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={fetchBooks}
                className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Retry Loading
              </button>
            </div>
          </div>
        )}

        {filteredBooks.length === 0 && !loading && (
          <div className="container mx-auto px-4 text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="text-gray-400 text-6xl mb-4">📚</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">
                No Books Found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your search to find what you're looking for.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterYear("all");
                }}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                Clear Search
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
