import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Logo from "@/components/elgaucho/Logo";
import TokenInput from "@/components/elgaucho/TokenInput";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/components/group/LanguageContext";
import LanguageSwitcher from "@/components/group/LanguageSwitcher";

export default function Landing() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleValidate = async (token) => {
    setIsLoading(true);
    setError("");

    try {
      const { data } = await base44.functions.invoke('getGroupOrder', { group_token: token });

      if (!data.ok) {
        setError(data.message || t('invalidToken'));
        return;
      }

      navigate(createPageUrl("GroupOrderEditor") + "?token=" + token);
    } catch (err) {
      setError(t('errorOccurred'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex flex-col">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#C5AA53]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#C5AA53]/3 blur-[100px] rounded-full" />
      </div>

      {/* Content */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <Logo size="large" />
        </motion.div>

        <div className="mb-8">
          <LanguageSwitcher position="center" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-bold text-[#F7F3E8] mb-3">
            {t('groupOrders')}
          </h2>
          <p className="text-[#B9B3A7] max-w-sm mx-auto">
            {t('fillMenuPreference')}
          </p>
        </motion.div>

        <TokenInput 
          onValidate={handleValidate}
          isLoading={isLoading}
          error={error}
        />
      </div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="relative text-center py-6 border-t border-[#C5AA53]/10"
      >
        <p className="text-xs text-[#B9B3A7]/50">
          © {new Date().getFullYear()} El Gaucho • group.elgaucho.nl
        </p>
      </motion.footer>
    </div>
  );
}