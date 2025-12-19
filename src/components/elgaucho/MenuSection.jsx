import React from "react";
import { motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function MenuSection({ 
  section, 
  value, 
  onChange, 
  allChoices,
  index 
}) {
  const { key, label, required, options, max, requiredIf } = section;

  // Check if this section should be visible based on requiredIf
  const shouldShow = () => {
    if (!requiredIf) return true;
    
    // Parse requiredIf like "main.needsDoneness"
    const [sectionKey, property] = requiredIf.split(".");
    const selectedOption = allChoices[sectionKey];
    
    if (!selectedOption) return false;
    
    // Find the selected option in the menu
    const menuSection = options;
    // We need to check the parent section's options
    return selectedOption?.needsDoneness === true;
  };

  if (!shouldShow() && requiredIf) return null;

  // Multi-select for sides
  if (max && max > 1) {
    const selectedItems = value || [];
    
    const handleToggle = (optionId) => {
      if (selectedItems.includes(optionId)) {
        onChange(selectedItems.filter(id => id !== optionId));
      } else if (selectedItems.length < max) {
        onChange([...selectedItems, optionId]);
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-[#F7F3E8]">
            {label}
            {required && <span className="text-[#C5AA53] ml-1">*</span>}
          </Label>
          <span className="text-xs text-[#B9B3A7]">
            {selectedItems.length}/{max} geselecteerd
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          {options.map((option) => {
            const isSelected = selectedItems.includes(option.id);
            const isDisabled = !isSelected && selectedItems.length >= max;
            
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => !isDisabled && handleToggle(option.id)}
                disabled={isDisabled}
                className={`
                  relative flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all duration-200
                  ${isSelected 
                    ? "bg-[#C5AA53]/20 border-[#C5AA53] text-[#F7F3E8]" 
                    : "bg-[#1B1B1B] border-[#C5AA53]/20 text-[#B9B3A7] hover:border-[#C5AA53]/40"
                  }
                  ${isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                `}
              >
                <div className={`
                  w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0
                  ${isSelected ? "bg-[#C5AA53] border-[#C5AA53]" : "border-[#C5AA53]/40"}
                `}>
                  {isSelected && <Check className="w-3 h-3 text-[#0F0F0F]" />}
                </div>
                <span className="text-sm truncate">{option.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // Single select dropdown
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="space-y-2"
    >
      <Label className="text-sm font-medium text-[#F7F3E8]">
        {label}
        {required && <span className="text-[#C5AA53] ml-1">*</span>}
      </Label>
      
      <Select value={value?.id || ""} onValueChange={(id) => {
        const selectedOption = options.find(opt => opt.id === id);
        onChange(selectedOption || null);
      }}>
        <SelectTrigger className="h-14 bg-[#1B1B1B] border-2 border-[#C5AA53]/20 text-[#F7F3E8] rounded-xl hover:border-[#C5AA53]/40 focus:border-[#C5AA53] transition-all duration-200">
          <SelectValue placeholder={`Kies ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent className="bg-[#1B1B1B] border-[#C5AA53]/30 rounded-xl">
          {options.map((option) => (
            <SelectItem
              key={option.id}
              value={option.id}
              className="text-[#F7F3E8] focus:bg-[#C5AA53]/20 focus:text-[#F7F3E8] rounded-lg cursor-pointer"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </motion.div>
  );
}