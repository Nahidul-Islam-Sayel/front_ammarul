import { createContext, useEffect, useState } from "react";

const LanguageContext = createContext({
  language: "en",
  changeLanguage: () => {},
});

export const LanguageProvider = ({ children, defaultLang = "en" }) => {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem("app_language") || defaultLang;
    } catch (e) {
      return defaultLang;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("app_language", language);
    } catch (e) {}
  }, [language]);

  const changeLanguage = (lang) => {
    const allowed = ["en", "bn", "ar"];
    if (!allowed.includes(lang)) return;
    setLanguage(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageContext;
