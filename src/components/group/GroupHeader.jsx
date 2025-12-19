import React from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, Users, MapPin, AlertTriangle, CheckCircle } from "lucide-react";
import { formatDate, formatTime, isLocked } from "./utils";
import { useLanguage } from "./LanguageContext";

export default function GroupHeader({ groupOrder, progress }) {
  const { t, language } = useLanguage();
  const locked = isLocked(groupOrder.lock_time);

  const formatDateLocale = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleDateString(language === 'nl' ? 'nl-NL' : 'en-US', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const formatTimeLocale = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString(language === 'nl' ? 'nl-NL' : 'en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      {locked ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#8B1E1E]/20 border-2 border-[#8B1E1E]/40 rounded-2xl p-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-[#8B1E1E] flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#8B1E1E]">{t('deadlinePassed')}</p>
              <p className="text-xs text-[#F7F3E8]/80 mt-0.5">
                {language === 'nl' 
                  ? 'Deze groepsbestelling is vergrendeld. Wijzigingen alleen via het restaurant.' 
                  : 'This group order is locked. Changes only through the restaurant.'}
              </p>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#C5AA53]/10 border border-[#C5AA53]/30 rounded-2xl p-4"
        >
          <div className="flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-[#C5AA53] flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[#F7F3E8]">
                {t('changesAllowed')} {language === 'nl' ? 'tot' : 'until'} {formatDateLocale(groupOrder.lock_time)}
              </p>
              <p className="text-xs text-[#B9B3A7] mt-0.5">
                {language === 'nl' ? '24 uur voor aanvang' : '24 hours before event'}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Group Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-[#1B1B1B] rounded-2xl p-5 border border-[#C5AA53]/10"
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5AA53]/10 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5 text-[#C5AA53]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#B9B3A7]">{language === 'nl' ? 'Restaurant' : 'Restaurant'}</p>
              <p className="text-sm text-[#F7F3E8] font-medium truncate">{groupOrder.restaurant_name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5AA53]/10 flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5 text-[#C5AA53]" />
            </div>
            <div>
              <p className="text-xs text-[#B9B3A7]">{language === 'nl' ? 'Groepsgrootte' : 'Group size'}</p>
              <p className="text-sm text-[#F7F3E8] font-medium">
                {groupOrder.party_size} {language === 'nl' ? 'personen' : 'people'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5AA53]/10 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-[#C5AA53]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#B9B3A7]">{t('date')}</p>
              <p className="text-sm text-[#F7F3E8] font-medium truncate">
                {formatDateLocale(groupOrder.reservation_time)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5AA53]/10 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-[#C5AA53]" />
            </div>
            <div>
              <p className="text-xs text-[#B9B3A7]">{t('time')}</p>
              <p className="text-sm text-[#F7F3E8] font-medium">
                {formatTimeLocale(groupOrder.reservation_time)} {language === 'nl' ? 'uur' : ''}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Progress Bar */}
      {progress && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#1B1B1B] rounded-2xl p-5 border border-[#C5AA53]/10"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-[#F7F3E8]">{t('progress')}</span>
            <span className="text-sm text-[#C5AA53] font-bold">{progress.percentage}%</span>
          </div>
          <div className="w-full h-3 bg-[#0F0F0F] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress.percentage}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-[#C5AA53] to-[#C5AA53]/80 rounded-full"
            />
          </div>
          <p className="text-xs text-[#B9B3A7] mt-2">
            {progress.filled} {language === 'nl' ? 'van' : 'of'} {groupOrder.party_size} {language === 'nl' ? 'personen ingevuld' : 'people filled'}
          </p>
        </motion.div>
      )}
    </div>
  );
}