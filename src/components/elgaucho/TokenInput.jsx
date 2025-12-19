import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/group/LanguageContext";

export default function TokenInput({ onValidate, isLoading, error }) {
  const { t } = useLanguage();
  const [token, setToken] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (token.trim()) {
      onValidate(token.trim().toUpperCase());
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="w-full max-w-md mx-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-3">
          <label 
            htmlFor="token" 
            className="block text-sm font-medium text-[#B9B3A7] tracking-wide"
          >
            {t('groupOrderId')}
          </label>
          <Input
            id="token"
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value.toUpperCase())}
            placeholder={t('example')}
            className="h-14 text-lg text-center tracking-widest font-mono bg-[#1B1B1B] border-2 border-[#C5AA53]/30 text-[#F7F3E8] placeholder:text-[#B9B3A7]/50 rounded-2xl focus:border-[#C5AA53] focus:ring-[#C5AA53]/20 transition-all duration-300"
            disabled={isLoading}
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-start gap-3 p-4 bg-[#8B1E1E]/20 border border-[#8B1E1E]/40 rounded-xl"
          >
            <AlertCircle className="w-5 h-5 text-[#8B1E1E] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[#F7F3E8]/90">{error}</p>
          </motion.div>
        )}

        <Button
          type="submit"
          disabled={!token.trim() || isLoading}
          className="w-full h-14 text-lg font-semibold bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#C5AA53]/20"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              {t('continue')}
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#B9B3A7]/70">
        {t('receivedFromOrganizer')}
        </p>
    </motion.div>
  );
}