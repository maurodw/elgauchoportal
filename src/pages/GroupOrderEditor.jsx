import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, AlertCircle, RefreshCw, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/group/Logo";
import GroupHeader from "@/components/group/GroupHeader";
import PersonCard from "@/components/group/PersonCard";
import PersonEditor from "@/components/group/PersonEditor";
import { isLocked, getPersonSummary, getProgressStats } from "@/components/group/utils";
import { useLanguage } from "@/components/group/LanguageContext";
import LanguageSwitcher from "@/components/group/LanguageSwitcher";

export default function GroupOrderEditor() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [selectedPersonIndex, setSelectedPersonIndex] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Fetch group order data from API
  const { data: apiData, isLoading, error: loadError } = useQuery({
    queryKey: ['groupOrderData', token],
    queryFn: async () => {
      const response = await base44.functions.invoke('getGroupOrder', { token });
      if (!response.data) {
        throw new Error(t('notFoundDesc'));
      }
      return response.data;
    },
    retry: 1,
    refetchInterval: 30000 // Refresh every 30 seconds to check lock status
  });

  // Update person mutation
  const updatePersonMutation = useMutation({
    mutationFn: async ({ personIndex, data }) => {
      const response = await base44.functions.invoke('updatePerson', {
        token,
        personIndex,
        data
      });
      
      if (response.status === 423) {
        throw new Error(response.data.error || t('lockedGroup'));
      }
      
      if (!response.data?.success) {
        throw new Error(response.data?.error || t('errorOccurred'));
      }
      
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupOrderData'] });
      setSelectedPersonIndex(null);
      setSuccessMessage(t('saved'));
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (err) => {
      setError(err.message || t('errorOccurred'));
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#C5AA53] animate-spin mx-auto mb-4" />
          <p className="text-[#B9B3A7]">{t('loading')}</p>
        </div>
      </div>
    );
  }

  if (loadError || !apiData) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-[#8B1E1E]/20 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-[#8B1E1E]" />
          </div>
          <h2 className="text-xl font-bold text-[#F7F3E8] mb-2">{t('notFound')}</h2>
          <p className="text-[#B9B3A7] mb-6">
            {t('notFoundDesc')}
          </p>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="border-[#C5AA53]/30 text-[#F7F3E8]"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {t('retry')}
          </Button>
        </div>
      </div>
    );
  }

  const { group: groupOrder, people, menu: menuConfig, counts: progress } = apiData;
  const locked = isLocked(groupOrder.lock_time) || groupOrder.status === 'LOCKED';

  const handlePersonClick = (index) => {
    setSelectedPersonIndex(index);
  };

  const handleSavePerson = (data) => {
    if (locked) {
      setError(t('lockedGroup'));
      return;
    }

    updatePersonMutation.mutate({ personIndex: selectedPersonIndex, data });
  };

  const selectedPerson = people.find(p => p.person_index === selectedPersonIndex);

  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#C5AA53]/5 blur-[120px] rounded-full" />
      </div>

      {/* Content */}
      <div className="relative max-w-4xl mx-auto px-6 py-8 pb-20">
        {/* Header with Logo and Language Switcher */}
        <div className="mb-8">
          {/* Desktop: Logo center, switcher right */}
          <div className="hidden md:flex items-center justify-between">
            <div className="flex-1" />
            <Logo />
            <div className="flex-1 flex justify-end">
              <LanguageSwitcher position="right" />
            </div>
          </div>
          
          {/* Mobile: Logo and switcher stacked centered */}
          <div className="md:hidden flex flex-col items-center gap-4">
            <Logo />
            <LanguageSwitcher position="center" />
          </div>
        </div>

        {/* Group Header */}
        <GroupHeader groupOrder={groupOrder} progress={progress} />

        {/* Success Message */}
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-6 bg-[#C5AA53]/20 border border-[#C5AA53]/40 rounded-xl p-4 flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5 text-[#C5AA53] flex-shrink-0" />
            <p className="text-sm text-[#F7F3E8] font-medium">{successMessage}</p>
          </motion.div>
        )}

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-[#8B1E1E]/20 border border-[#8B1E1E]/40 rounded-xl p-4 flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-[#8B1E1E] flex-shrink-0" />
            <p className="text-sm text-[#F7F3E8]">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto text-[#F7F3E8]/70 hover:text-[#F7F3E8]">
              <motion.span whileHover={{ scale: 1.1 }}>✕</motion.span>
            </button>
          </motion.div>
        )}

        {/* Person Cards */}
        <div className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#F7F3E8] mb-4">{t('people')}</h2>
          {Array.from({ length: groupOrder.party_size }, (_, i) => i + 1).map((index) => {
            const person = people.find(p => p.person_index === index);
            const summary = getPersonSummary(person, menuConfig);
            
            return (
              <PersonCard
                key={index}
                person={person}
                personIndex={index}
                summary={summary}
                onClick={() => handlePersonClick(index)}
                isLocked={locked}
              />
            );
          })}
        </div>

        {/* Help Text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <p className="text-sm text-[#B9B3A7]/70">
            {locked 
              ? t('lockedMessage')
              : t('clickToEdit')
            }
          </p>
        </motion.div>
      </div>

      {/* Person Editor Modal */}
      <AnimatePresence>
        {selectedPersonIndex && (
          <PersonEditor
            person={selectedPerson}
            personIndex={selectedPersonIndex}
            menuConfig={menuConfig}
            onSave={handleSavePerson}
            onClose={() => setSelectedPersonIndex(null)}
            isSaving={updatePersonMutation.isPending}
            isLocked={locked}
          />
        )}
      </AnimatePresence>
    </div>
  );
}