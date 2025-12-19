import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Mail, ChefHat, AlertCircle, MessageSquare, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DIET_OPTIONS } from "./config";
import { useLanguage } from "./LanguageContext";

export default function PersonEditor({ 
  person, 
  personIndex, 
  menuConfig, 
  onSave, 
  onClose,
  isSaving,
  isLocked = false
}) {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    name: person?.name || "",
    email: person?.email || "",
    starter: person?.starter || null,
    main: person?.main || null,
    doneness: person?.doneness || null,
    sides: person?.sides || [],
    sauce: person?.sauce || null,
    dessert: person?.dessert || null,
    diet_flags: person?.diet_flags || [],
    allergies_text: person?.allergies_text || "",
    notes: person?.notes || ""
  });

  const [errors, setErrors] = useState([]);

  const handleChoiceChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
    setErrors([]);
  };

  const handleSidesChange = (sideId) => {
    const currentSides = formData.sides || [];
    const sidesSection = menuConfig.sections.find(s => s.key === "sides");
    const maxSides = sidesSection?.max || 2;

    let newSides;
    if (currentSides.includes(sideId)) {
      newSides = currentSides.filter(id => id !== sideId);
    } else if (currentSides.length < maxSides) {
      newSides = [...currentSides, sideId];
    } else {
      return; // Max reached
    }

    handleChoiceChange("sides", newSides);
  };

  const handleDietToggle = (dietId) => {
    setFormData(prev => ({
      ...prev,
      diet_flags: prev.diet_flags.includes(dietId)
        ? prev.diet_flags.filter(id => id !== dietId)
        : [...prev.diet_flags, dietId]
    }));
  };

  const validateAndSave = () => {
    const validationErrors = [];

    if (!formData.name.trim()) {
      validationErrors.push(t('fillName'));
    }

    if (!formData.main) {
      validationErrors.push(t('chooseMain'));
    }

    // Check if doneness is required
    const mainOption = menuConfig.sections
      .find(s => s.key === "main")
      ?.options.find(o => o.id === formData.main);
    
    if (mainOption?.needsDoneness && !formData.doneness) {
      validationErrors.push(t('chooseDoneness'));
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave(formData);
  };

  // Check if main needs doneness
  const mainOption = menuConfig.sections
    .find(s => s.key === "main")
    ?.options.find(o => o.id === formData.main);
  const needsDoneness = mainOption?.needsDoneness;

  const getDietLabel = (dietId) => {
    const labels = {
      vegetarian: t('vegetarian'),
      vegan: t('vegan'),
      gluten_free: t('glutenFree'),
      lactose_free: t('lactoseFree')
    };
    return labels[dietId] || dietId;
  };

  const getSectionLabel = (key) => {
    const labels = {
      starter: t('starter'),
      main: t('main'),
      doneness: t('doneness'),
      sides: t('sides'),
      sauce: t('sauce'),
      dessert: t('dessert')
    };
    return labels[key] || key;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-0 md:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0F0F0F] w-full md:max-w-2xl md:rounded-3xl rounded-t-3xl max-h-[90vh] overflow-hidden flex flex-col border-2 border-[#C5AA53]/20"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#C5AA53]/10">
          <h2 className="text-xl font-bold text-[#F7F3E8]">{t('person')} {personIndex}</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-[#1B1B1B] hover:bg-[#C5AA53]/20 transition-colors flex items-center justify-center"
          >
            <X className="w-5 h-5 text-[#F7F3E8]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Personal Info */}
          <div className="bg-[#1B1B1B] rounded-2xl p-5 space-y-4 border border-[#C5AA53]/10">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-5 h-5 text-[#C5AA53]" />
              <h3 className="text-base font-semibold text-[#F7F3E8]">{t('guestDetails')}</h3>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#F7F3E8]">
                {t('name')} <span className="text-[#C5AA53]">*</span>
              </Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder={t('namePlaceholder')}
                className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53]"
                disabled={isLocked}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#F7F3E8]">
                {t('emailOptional')}
              </Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder={t('emailPlaceholder')}
                className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53]"
                disabled={isLocked}
              />
            </div>
          </div>

          {/* Menu Choices */}
          <div className="bg-[#1B1B1B] rounded-2xl p-5 space-y-5 border border-[#C5AA53]/10">
            <div className="flex items-center gap-2 mb-2">
              <ChefHat className="w-5 h-5 text-[#C5AA53]" />
              <h3 className="text-base font-semibold text-[#F7F3E8]">{t('menuChoice')}</h3>
            </div>

            {menuConfig.sections.map((section) => {
              // Skip doneness if not needed
              if (section.key === "doneness" && !needsDoneness) return null;

              if (section.key === "sides" && section.max > 1) {
                // Multi-select for sides
                const selectedSides = formData.sides || [];
                return (
                  <div key={section.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium text-[#F7F3E8]">{getSectionLabel(section.key)}</Label>
                      <span className="text-xs text-[#B9B3A7]">
                        {selectedSides.length}/{section.max}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {section.options.map((option) => {
                        const isSelected = selectedSides.includes(option.id);
                        const isDisabled = !isSelected && selectedSides.length >= section.max;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => !isDisabled && !isLocked && handleSidesChange(option.id)}
                            disabled={isDisabled || isLocked}
                            className={`
                              flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all
                              ${isSelected 
                                ? "bg-[#C5AA53]/20 border-[#C5AA53] text-[#F7F3E8]" 
                                : "bg-[#0F0F0F] border-[#C5AA53]/20 text-[#B9B3A7] hover:border-[#C5AA53]/40"
                              }
                              ${(isDisabled || isLocked) ? "opacity-50 cursor-not-allowed" : ""}
                            `}
                          >
                            <Checkbox checked={isSelected} className="pointer-events-none" />
                            <span className="text-sm">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              // Regular dropdown
              return (
                <div key={section.key} className="space-y-2">
                  <Label className="text-sm font-medium text-[#F7F3E8]">
                    {getSectionLabel(section.key)}
                    {section.required && <span className="text-[#C5AA53] ml-1">*</span>}
                  </Label>
                  <Select
                    value={formData[section.key] || ""}
                    onValueChange={(value) => handleChoiceChange(section.key, value)}
                    disabled={isLocked}
                  >
                    <SelectTrigger className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl">
                      <SelectValue placeholder={`${t('selectOption')} ${getSectionLabel(section.key).toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1B1B1B] border-[#C5AA53]/30 rounded-xl max-h-64">
                      {section.options.map((option) => (
                        <SelectItem
                          key={option.id}
                          value={option.id}
                          className="text-[#F7F3E8] focus:bg-[#C5AA53]/20 rounded-lg cursor-pointer"
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
          </div>

          {/* Diet & Allergies */}
          <div className="bg-[#1B1B1B] rounded-2xl p-5 space-y-4 border border-[#C5AA53]/10">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-[#C5AA53]" />
              <h3 className="text-base font-semibold text-[#F7F3E8]">{t('dietaryPreferences')}</h3>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#F7F3E8]">{t('dietaryPreferences')}</Label>
              <div className="grid grid-cols-2 gap-2">
                {DIET_OPTIONS.map((diet) => {
                  const isSelected = formData.diet_flags.includes(diet.id);
                  return (
                    <button
                      key={diet.id}
                      type="button"
                      onClick={() => !isLocked && handleDietToggle(diet.id)}
                      disabled={isLocked}
                      className={`
                        flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all
                        ${isSelected 
                          ? "bg-[#C5AA53]/20 border-[#C5AA53] text-[#F7F3E8]" 
                          : "bg-[#0F0F0F] border-[#C5AA53]/20 text-[#B9B3A7] hover:border-[#C5AA53]/40"
                        }
                        ${isLocked ? "opacity-50 cursor-not-allowed" : ""}
                      `}
                    >
                      <Checkbox checked={isSelected} className="pointer-events-none" />
                      <span className="text-sm">{diet.icon} {getDietLabel(diet.id)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#F7F3E8]">{t('allergies')}</Label>
              <Input
                value={formData.allergies_text}
                onChange={(e) => setFormData(prev => ({ ...prev, allergies_text: e.target.value }))}
                placeholder={t('allergiesPlaceholder')}
                className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53]"
                disabled={isLocked}
              />
            </div>
          </div>

          {/* Notes */}
          <div className="bg-[#1B1B1B] rounded-2xl p-5 space-y-2 border border-[#C5AA53]/10">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-5 h-5 text-[#C5AA53]" />
              <Label className="text-base font-semibold text-[#F7F3E8]">{t('additionalNotes')}</Label>
            </div>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder={t('notesPlaceholder')}
              className="min-h-[80px] bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53] resize-none"
              disabled={isLocked}
            />
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div className="bg-[#8B1E1E]/20 border border-[#8B1E1E]/40 rounded-xl p-4">
              {errors.map((error, index) => (
                <p key={index} className="text-sm text-[#F7F3E8] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#8B1E1E]" />
                  {error}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[#C5AA53]/10 flex gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className={`${isLocked ? 'w-full' : 'flex-1'} h-12 border-2 border-[#C5AA53]/30 text-[#F7F3E8] hover:bg-[#1B1B1B] rounded-xl`}
          >
            {isLocked ? 'Sluiten' : t('cancel')}
          </Button>
          {!isLocked && (
            <Button
              onClick={validateAndSave}
              disabled={isSaving}
              className="flex-1 h-12 bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-semibold rounded-xl"
            >
              {isSaving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {t('save')}
                </>
              )}
            </Button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}