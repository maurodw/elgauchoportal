import React from "react";
import { motion } from "framer-motion";
import { Lock, Phone, AlertTriangle } from "lucide-react";
import { CONFIG } from "./config";

export default function LockedScreen({ group }) {
  const formatDate = () => {
    if (!group?.date) return "";
    return new Date(group.date).toLocaleDateString("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
        className="w-24 h-24 rounded-full bg-[#8B1E1E]/20 flex items-center justify-center mb-8"
      >
        <Lock className="w-12 h-12 text-[#8B1E1E]" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-2xl font-bold text-[#F7F3E8] mb-3"
      >
        Deadline verstreken
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-[#B9B3A7] mb-8 max-w-sm"
      >
        De deadline voor deze groepsbestelling is verstreken. Wijzigingen zijn alleen nog mogelijk via het restaurant.
      </motion.p>

      {group && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-[#1B1B1B] rounded-2xl p-5 border border-[#C5AA53]/10 mb-8 w-full max-w-sm"
        >
          <div className="flex items-center gap-3 text-[#B9B3A7]">
            <AlertTriangle className="w-5 h-5 text-[#C5AA53]" />
            <div className="text-left">
              <p className="text-sm text-[#F7F3E8] font-medium">{group.restaurant}</p>
              <p className="text-xs">{formatDate()} om {group.time} uur</p>
            </div>
          </div>
        </motion.div>
      )}

      <motion.a
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        href={`tel:${CONFIG.RESTAURANT_PHONE.replace(/\s/g, '')}`}
        className="flex items-center justify-center gap-3 w-full max-w-xs h-14 bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-semibold rounded-xl transition-all duration-200"
      >
        <Phone className="w-5 h-5" />
        Bel El Gaucho
      </motion.a>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-6 text-sm text-[#B9B3A7]/70"
      >
        {CONFIG.RESTAURANT_PHONE}
      </motion.p>
    </motion.div>
  );
}