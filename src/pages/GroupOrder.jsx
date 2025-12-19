import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/elgaucho/Logo";
import GroupHeader from "@/components/elgaucho/GroupHeader";
import OrderForm from "@/components/elgaucho/OrderForm";
import SuccessScreen from "@/components/elgaucho/SuccessScreen";
import LockedScreen from "@/components/elgaucho/LockedScreen";
import { getSubmitUrl } from "@/components/elgaucho/config";
import { createPageUrl } from "@/utils";

export default function GroupOrder() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastResponse, setLastResponse] = useState(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("eg_session");
    if (!stored) {
      navigate(createPageUrl("Landing"));
      return;
    }

    try {
      const data = JSON.parse(stored);
      setSession(data);
    } catch {
      navigate(createPageUrl("Landing"));
    }
  }, [navigate]);

  if (!session) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C5AA53] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Check if locked
  const isLocked = session.status === "LOCKED" || new Date() > new Date(session.group.deadline);

  if (isLocked) {
    return (
      <div className="min-h-screen bg-[#0F0F0F]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#8B1E1E]/5 blur-[120px] rounded-full" />
        </div>
        
        <div className="relative max-w-lg mx-auto px-6 py-8">
          <div className="mb-8">
            <Logo size="small" />
          </div>
          <LockedScreen group={session.group} />
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#0F0F0F]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#C5AA53]/5 blur-[120px] rounded-full" />
        </div>
        
        <div className="relative max-w-lg mx-auto px-6 py-8">
          <div className="mb-8">
            <Logo size="small" />
          </div>
          <SuccessScreen 
            deadline={session.group.deadline}
            onNewOrder={() => setIsSuccess(false)}
          />
        </div>
      </div>
    );
  }

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const payload = {
        token: session.token,
        guest: formData.guest,
        choices: formData.choices,
        diet_flags: formData.diet_flags,
        allergies_text: formData.allergies_text,
        notes: formData.notes
      };

      const response = await fetch(getSubmitUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      // Store for audit
      const auditLog = JSON.parse(sessionStorage.getItem("eg_audit") || "[]");
      auditLog.push({
        timestamp: new Date().toISOString(),
        request: payload,
        response: data,
        requestId: data.request_id || null
      });
      sessionStorage.setItem("eg_audit", JSON.stringify(auditLog.slice(-10))); // Keep last 10

      setLastResponse(data);

      if (!response.ok || !data.ok) {
        setSubmitError(data.message || "Er is een fout opgetreden bij het opslaan.");
        return;
      }

      setIsSuccess(true);
    } catch (err) {
      setSubmitError("Verbindingsfout. Controleer je internetverbinding en probeer opnieuw.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    sessionStorage.removeItem("eg_session");
    navigate(createPageUrl("Landing"));
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#C5AA53]/5 blur-[120px] rounded-full" />
      </div>

      {/* Content */}
      <div className="relative max-w-lg mx-auto px-6 py-8 pb-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-[#B9B3A7] hover:text-[#F7F3E8] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Terug</span>
          </button>
          <Logo size="small" />
          <div className="w-16" /> {/* Spacer for centering */}
        </div>

        {/* Group Info */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <GroupHeader group={session.group} status={session.status} />
        </motion.div>

        {/* Order Form */}
        <OrderForm
          menu={session.menu}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          error={submitError}
        />
      </div>
    </div>
  );
}