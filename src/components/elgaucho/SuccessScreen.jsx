import React from "react";
import { motion } from "framer-motion";
import { CheckCircle, Clock, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONFIG } from "./config";

export default function SuccessScreen({ deadline, onNewOrder }) {
  const formatDeadline = () => {
    if (!deadline) return "";
    return new Date(deadline).toLocaleDateString("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
        className="w-24 h-24 rounded-full bg-[#C5AA53]/20 flex items-center justify-center mb-8"
      >
        <CheckCircle className="w-12 h-12 text-[#C5AA53]" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-2xl font-bold text-[#F7F3E8] mb-3"
      >
        Dank je!
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-[#B9B3A7] mb-8 max-w-sm"
      >
        Je keuze is opgeslagen. Je kunt aanpassen tot de deadline.
      </motion.p>

      {deadline && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex items-center gap-3 px-5 py-3 bg-[#1B1B1B] rounded-xl border border-[#C5AA53]/20 mb-8"
        >
          <Clock className="w-5 h-5 text-[#C5AA53]" />
          <div className="text-left">
            <p className="text-xs text-[#B9B3A7]">Deadline voor wijzigingen</p>
            <p className="text-sm text-[#F7F3E8] font-medium">{formatDeadline()}</p>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="space-y-3 w-full max-w-xs"
      >
        <Button
          onClick={onNewOrder}
          className="w-full h-12 bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-semibold rounded-xl"
        >
          Nog een bestelling invoeren
        </Button>

        <a
          href={`tel:${CONFIG.RESTAURANT_PHONE.replace(/\s/g, '')}`}
          className="flex items-center justify-center gap-2 w-full h-12 bg-transparent border-2 border-[#C5AA53]/30 hover:border-[#C5AA53]/50 text-[#F7F3E8] font-medium rounded-xl transition-all duration-200"
        >
          <Phone className="w-4 h-4" />
          Bel El Gaucho
        </a>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-8 text-xs text-[#B9B3A7]/60"
      >
        Na de deadline alleen wijzigingen via het restaurant.
      </motion.p>
    </motion.div>
  );
}