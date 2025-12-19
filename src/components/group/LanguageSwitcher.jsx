import React from "react";
import { motion } from "framer-motion";
import { useLanguage } from "./LanguageContext";

export default function LanguageSwitcher({ position = "center" }) {
  const { language, setLanguage } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className={`flex items-center gap-2 ${
        position === "center" ? "justify-center" : ""
      }`}
    >
      <button
        onClick={() => setLanguage('nl')}
        className={`
          px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200
          ${language === 'nl' 
            ? 'bg-[#C5AA53] text-[#0F0F0F]' 
            : 'bg-[#1B1B1B] text-[#B9B3A7] hover:text-[#F7F3E8] border border-[#C5AA53]/20'
          }
        `}
      >
        NL
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`
          px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200
          ${language === 'en' 
            ? 'bg-[#C5AA53] text-[#0F0F0F]' 
            : 'bg-[#1B1B1B] text-[#B9B3A7] hover:text-[#F7F3E8] border border-[#C5AA53]/20'
          }
        `}
      >
        EN
      </button>
    </motion.div>
  );
}