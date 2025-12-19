import React from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, Users, Download, ExternalLink, CheckSquare, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";

export default function GroupOrderCard({ groupOrder, people, isSelected, onToggleSelect, onExportPDF }) {
  const lockTime = new Date(groupOrder.lock_time);
  const reservationTime = new Date(groupOrder.reservation_time);
  const now = new Date();
  
  const isLocked = now >= lockTime;
  const isPast = now >= reservationTime;
  const timeUntilLock = lockTime - now;
  
  const hoursUntilLock = Math.floor(timeUntilLock / (1000 * 60 * 60));
  const daysUntilLock = Math.floor(hoursUntilLock / 24);
  
  const filledCount = people.filter(p => p.name && p.main).length;
  const progress = Math.round((filledCount / groupOrder.party_size) * 100);
  
  const formatDate = (date) => {
    return date.toLocaleDateString("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };
  
  const formatTime = (date) => {
    return date.toLocaleTimeString("nl-NL", {
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  
  const getStatusColor = () => {
    if (isPast) return "bg-[#8B1E1E]/20 border-[#8B1E1E]/40 text-[#8B1E1E]";
    if (isLocked) return "bg-[#C5AA53]/20 border-[#C5AA53]/40 text-[#C5AA53]";
    if (hoursUntilLock <= 24) return "bg-orange-500/20 border-orange-500/40 text-orange-500";
    return "bg-green-500/20 border-green-500/40 text-green-500";
  };
  
  const getStatusText = () => {
    if (isPast) return "Afgelopen";
    if (isLocked) return "Vergrendeld";
    if (daysUntilLock > 1) return `Nog ${daysUntilLock} dagen`;
    if (hoursUntilLock > 0) return `Nog ${hoursUntilLock} uur`;
    return "Bijna vergrendeld";
  };
  
  const groupOrderUrl = `https://el-gaucho-groepsbestellingen-portal-609859c5.base44.app/GroupOrderEditor?token=${groupOrder.group_token}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-[#1B1B1B] rounded-xl border overflow-hidden hover:border-[#C5AA53]/40 transition-all ${
        isSelected ? 'border-[#C5AA53] ring-2 ring-[#C5AA53]/50' : 'border-[#C5AA53]/20'
      }`}
    >
      {/* Header */}
      <div className="p-6 border-b border-[#C5AA53]/10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3">
            <button
              onClick={onToggleSelect}
              className="mt-1 text-[#C5AA53] hover:text-[#C5AA53]/70 transition-colors"
            >
              {isSelected ? (
                <CheckSquare className="w-5 h-5" />
              ) : (
                <Square className="w-5 h-5" />
              )}
            </button>
            <div>
              <h3 className="text-xl font-bold text-[#F7F3E8] mb-1">
                Groepsreservering #{groupOrder.group_token.split('-')[1]}
              </h3>
              <div className="flex items-center gap-2 text-sm text-[#B9B3A7]">
                <Users className="w-4 h-4" />
                <span>{groupOrder.party_size} personen</span>
              </div>
            </div>
          </div>
          
          {/* Desktop: Status and PDF side by side */}
          <div className="hidden md:flex flex-col gap-2">
            <div className={`px-3 py-1.5 rounded-full text-xs font-medium border ${getStatusColor()}`}>
              {getStatusText()}
            </div>
            {isLocked && (
              <Button
                onClick={() => onExportPDF(groupOrder, people)}
                size="sm"
                className="bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-medium"
              >
                <Download className="w-3 h-3 mr-1" />
                PDF
              </Button>
            )}
          </div>
        </div>
        
        {/* Mobile: Status and PDF below title */}
        <div className="md:hidden flex gap-2 mb-4 justify-center">
          <div className={`px-3 py-1.5 rounded-full text-xs font-medium border ${getStatusColor()}`}>
            {getStatusText()}
          </div>
          {isLocked && (
            <Button
              onClick={() => onExportPDF(groupOrder, people)}
              size="sm"
              className="bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-medium"
            >
              <Download className="w-3 h-3 mr-1" />
              PDF
            </Button>
          )}
        </div>
        
        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 text-sm">
            <div className="w-10 h-10 rounded-lg bg-[#C5AA53]/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-[#B9B3A7] text-xs">Datum</p>
              <p className="text-[#F7F3E8] font-medium">{formatDate(reservationTime)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <div className="w-10 h-10 rounded-lg bg-[#C5AA53]/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-[#B9B3A7] text-xs">Tijd</p>
              <p className="text-[#F7F3E8] font-medium">{formatTime(reservationTime)}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Progress */}
      <div className="px-6 py-4 bg-[#0F0F0F]/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#B9B3A7]">Ingevuld</span>
          <span className="text-sm font-medium text-[#F7F3E8]">{filledCount}/{groupOrder.party_size}</span>
        </div>
        <div className="w-full h-2 bg-[#1B1B1B] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-full bg-gradient-to-r from-[#C5AA53] to-[#C5AA53]/70"
          />
        </div>
      </div>
      
      {/* Actions */}
      <div className="p-4">
        <Button
          onClick={() => window.open(groupOrderUrl, '_blank')}
          className="w-full bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-medium"
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          Bekijken
        </Button>
      </div>
    </motion.div>
  );
}