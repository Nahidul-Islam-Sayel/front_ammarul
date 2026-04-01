import React, { createContext, useEffect, useState } from "react";
import Banner from "./components/Banner";
import Books from "./components/Books";
import CommentsSlider from "./components/Comments";
import Footer from "./components/Footer";
import LecturesSlider from "./components/LecturesSlider";
import Navbar from "./components/Navbar";
import ProgramsSlider from "./components/ProgramsSlider";

// single exported context used across the app
export const userContext = createContext();

export default function App() {
  // read initial language from localStorage (safe read)
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem("language") || "en";
    } catch (e) {
      return "en";
    }
  });

  // persist language to localStorage and update document attributes immediately
  useEffect(() => {
    try {
      const prev = localStorage.getItem("language");
      if (prev !== language) localStorage.setItem("language", language);
    } catch (e) {
      // ignore storage errors (e.g. private mode)
    }

    // set html lang and direction for accessibility and RTL support
    const langAttr = language === "bn" ? "bn" : language === "ar" ? "ar" : "en";
    document.documentElement.lang = langAttr;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    console.log(`[App] language changed -> ${language}`);
  }, [language]);

  // sync across other tabs/windows (update context when localStorage changes)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "language") {
        const newLang = e.newValue || "en";
        if (newLang !== language) {
          console.log(`[App] storage event detected: ${language} -> ${newLang}`);
          setLanguage(newLang);
        } else {
          console.log(`[App] storage event: language unchanged (${newLang})`);
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [language]);

  return (
    // provide array shape [language, setLanguage] so existing components that expect that will work
    <userContext.Provider value={[language, setLanguage]}>
      <div className="font-sans overflow-hidden">
        {/* Hero Section */}
        <div
          className="min-h-[500px] md:h-[600px] w-full bg-no-repeat bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://ahmadalsayed.net/_next/image?url=%2Fhomepage%2Fbg1.png&w=1920&q=75')",
          }}
        >
          <Navbar />
          <Banner />
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4">
          <Books />
          <ProgramsSlider />
          <LecturesSlider />
          <CommentsSlider />
        </div>

        <Footer />
      </div>
    </userContext.Provider>
  );
}
