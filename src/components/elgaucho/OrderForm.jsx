import React, { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, MessageSquare, AlertCircle, Loader2, ChefHat } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import MenuSection from "./MenuSection";

const DIET_OPTIONS = [
  { id: "vegetarian", label: "Vegetarisch" },
  { id: "vegan", label: "Veganistisch" },
  { id: "gluten_free", label: "Glutenvrij" },
  { id: "lactose_free", label: "Lactosevrij" },
  { id: "halal", label: "Halal" },
  { id: "kosher", label: "Koosjer" }
];

export default function OrderForm({ menu, onSubmit, isSubmitting, error }) {
  const [guest, setGuest] = useState({ name: "", email: "" });
  const [choices, setChoices] = useState({});
  const [dietFlags, setDietFlags] = useState([]);
  const [allergies, setAllergies] = useState("");
  const [notes, setNotes] = useState("");

  const handleChoiceChange = (key, value) => {
    setChoices(prev => ({ ...prev, [key]: value }));
  };

  const handleDietToggle = (dietId) => {
    setDietFlags(prev => 
      prev.includes(dietId) 
        ? prev.filter(id => id !== dietId)
        : [...prev, dietId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Prepare choices for submission
    const preparedChoices = {};
    Object.entries(choices).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        preparedChoices[key] = value;
      } else if (value) {
        preparedChoices[key] = value.id || value;
      }
    });

    onSubmit({
      guest,
      choices: preparedChoices,
      diet_flags: dietFlags,
      allergies_text: allergies,
      notes
    });
  };

  const isMainSelected = choices.main?.needsDoneness;

  // Filter sections to show doneness only when needed
  const visibleSections = menu.sections.filter(section => {
    if (section.requiredIf === "main.needsDoneness") {
      return isMainSelected;
    }
    return true;
  });

  const isFormValid = () => {
    if (!guest.name.trim()) return false;
    
    // Check required sections
    for (const section of menu.sections) {
      if (section.required && !choices[section.key]) {
        return false;
      }
      if (section.requiredIf === "main.needsDoneness" && isMainSelected && !choices[section.key]) {
        return false;
      }
    }
    
    return true;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Guest Info Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#1B1B1B] rounded-2xl p-5 space-y-4 border border-[#C5AA53]/10"
      >
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-[#C5AA53]" />
          <h3 className="text-lg font-semibold text-[#F7F3E8]">Jouw gegevens</h3>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#F7F3E8]">
            Naam <span className="text-[#C5AA53]">*</span>
          </Label>
          <Input
            value={guest.name}
            onChange={(e) => setGuest(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Je volledige naam"
            className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53] placeholder:text-[#B9B3A7]/50"
            required
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#F7F3E8]">
            E-mail <span className="text-[#B9B3A7] text-xs">(optioneel)</span>
          </Label>
          <Input
            type="email"
            value={guest.email}
            onChange={(e) => setGuest(prev => ({ ...prev, email: e.target.value }))}
            placeholder="je@email.nl"
            className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53] placeholder:text-[#B9B3A7]/50"
          />
        </div>
      </motion.div>

      {/* Menu Sections */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-[#1B1B1B] rounded-2xl p-5 space-y-5 border border-[#C5AA53]/10"
      >
        <div className="flex items-center gap-2 mb-2">
          <ChefHat className="w-5 h-5 text-[#C5AA53]" />
          <h3 className="text-lg font-semibold text-[#F7F3E8]">Je menukeuze</h3>
        </div>

        {visibleSections.map((section, index) => (
          <MenuSection
            key={section.key}
            section={section}
            value={choices[section.key]}
            onChange={(value) => handleChoiceChange(section.key, value)}
            allChoices={choices}
            index={index}
          />
        ))}
      </motion.div>

      {/* Diet & Allergies Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-[#1B1B1B] rounded-2xl p-5 space-y-5 border border-[#C5AA53]/10"
      >
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="w-5 h-5 text-[#C5AA53]" />
          <h3 className="text-lg font-semibold text-[#F7F3E8]">Dieet & allergieën</h3>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium text-[#F7F3E8]">Dieetvoorkeuren</Label>
          <div className="grid grid-cols-2 gap-2">
            {DIET_OPTIONS.map((diet) => {
              const isSelected = dietFlags.includes(diet.id);
              return (
                <button
                  key={diet.id}
                  type="button"
                  onClick={() => handleDietToggle(diet.id)}
                  className={`
                    flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all duration-200
                    ${isSelected 
                      ? "bg-[#C5AA53]/20 border-[#C5AA53] text-[#F7F3E8]" 
                      : "bg-[#0F0F0F] border-[#C5AA53]/20 text-[#B9B3A7] hover:border-[#C5AA53]/40"
                    }
                  `}
                >
                  <Checkbox 
                    checked={isSelected} 
                    className="border-[#C5AA53]/40 data-[state=checked]:bg-[#C5AA53] data-[state=checked]:border-[#C5AA53]"
                  />
                  <span className="text-sm">{diet.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#F7F3E8]">
            Allergieën <span className="text-[#B9B3A7] text-xs">(optioneel)</span>
          </Label>
          <Input
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="bijv. noten, schaaldieren"
            className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53] placeholder:text-[#B9B3A7]/50"
          />
        </div>
      </motion.div>

      {/* Notes Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-[#1B1B1B] rounded-2xl p-5 border border-[#C5AA53]/10"
      >
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="w-5 h-5 text-[#C5AA53]" />
          <h3 className="text-lg font-semibold text-[#F7F3E8]">Opmerkingen</h3>
        </div>

        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Extra wensen of opmerkingen..."
          className="min-h-[100px] bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl focus:border-[#C5AA53] placeholder:text-[#B9B3A7]/50 resize-none"
        />
      </motion.div>

      {/* Error Message */}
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

      {/* Submit Button */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Button
          type="submit"
          disabled={!isFormValid() || isSubmitting}
          className="w-full h-14 text-lg font-semibold bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#C5AA53]/20"
        >
          {isSubmitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            "Bestelling opslaan"
          )}
        </Button>
      </motion.div>
    </form>
  );
}