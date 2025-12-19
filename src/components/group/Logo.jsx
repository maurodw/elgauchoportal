import React from "react";
import { motion } from "framer-motion";
import { useLanguage } from "./LanguageContext";

export default function Logo({ size = "default" }) {
  const { t } = useLanguage();
  const sizes = {
    small: { text: "text-xl", spacing: "tracking-[0.3em]" },
    default: { text: "text-2xl", spacing: "tracking-[0.4em]" },
    large: { text: "text-3xl", spacing: "tracking-[0.5em]" }
  };

  const s = sizes[size] || sizes.default;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center"
    >
      <h1 className={`${s.text} font-bold ${s.spacing} text-[#C5AA53] uppercase`}>
        El Gaucho
      </h1>
      <div className="flex items-center justify-center gap-3 mt-2">
        <div className="h-px w-8 bg-gradient-to-r from-transparent to-[#C5AA53]/50" />
        <span className="text-xs text-[#B9B3A7] tracking-[0.2em] uppercase">
          {t('groupOrders')}
        </span>
        <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#C5AA53]/50" />
      </div>
    </motion.div>
  );
}