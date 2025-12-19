import React from "react";
import { motion } from "framer-motion";
import { User, MessageSquare, ChevronRight } from "lucide-react";
import { useLanguage } from "./LanguageContext";

export default function PersonCard({ person, personIndex, summary, onClick, isLocked }) {
  const { t } = useLanguage();
  const isEmpty = !person || !person.name;
  const hasNotes = person?.allergies_text || person?.notes || (person?.diet_flags && person.diet_flags.length > 0);

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={!isLocked ? { scale: 1.02 } : {}}
      whileTap={!isLocked ? { scale: 0.98 } : {}}
      onClick={onClick}
      disabled={isLocked}
      className={`
        w-full text-left p-4 rounded-2xl border-2 transition-all duration-200
        ${isEmpty 
          ? "bg-[#1B1B1B] border-[#C5AA53]/20 hover:border-[#C5AA53]/40" 
          : "bg-[#1B1B1B] border-[#C5AA53]/30 hover:border-[#C5AA53]"
        }
        ${isLocked ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className={`
          w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
          ${isEmpty ? "bg-[#C5AA53]/10" : "bg-[#C5AA53]/20"}
        `}>
          <User className="w-6 h-6 text-[#C5AA53]" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-[#B9B3A7]">{t('person')} {personIndex}</span>
            {hasNotes && !isEmpty && (
              <div className="w-5 h-5 rounded-full bg-[#C5AA53]/20 flex items-center justify-center">
                <MessageSquare className="w-3 h-3 text-[#C5AA53]" />
              </div>
            )}
          </div>

          {isEmpty ? (
            <p className="text-sm text-[#B9B3A7]/70 italic">{t('emptySlot')}</p>
          ) : (
            <>
              <p className="text-sm font-semibold text-[#F7F3E8] truncate mb-1">{person.name}</p>
              <p className="text-xs text-[#B9B3A7] truncate">{summary}</p>
            </>
          )}
        </div>

        {/* Arrow */}
        {!isLocked && (
          <ChevronRight className="w-5 h-5 text-[#C5AA53]/50 flex-shrink-0" />
        )}
      </div>
    </motion.button>
  );
}