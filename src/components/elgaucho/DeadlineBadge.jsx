import React from "react";
import { Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function DeadlineBadge({ deadline, status }) {
  const deadlineDate = new Date(deadline);
  const now = new Date();
  const isLocked = status === "LOCKED" || now > deadlineDate;
  
  const timeRemaining = deadlineDate - now;
  const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60));
  const daysRemaining = Math.floor(hoursRemaining / 24);
  
  const formatDeadline = () => {
    return deadlineDate.toLocaleDateString("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getUrgencyLevel = () => {
    if (isLocked) return "locked";
    if (hoursRemaining < 24) return "urgent";
    if (daysRemaining < 3) return "warning";
    return "normal";
  };

  const urgency = getUrgencyLevel();

  const styles = {
    locked: {
      bg: "bg-[#8B1E1E]/20",
      border: "border-[#8B1E1E]/40",
      text: "text-[#8B1E1E]",
      icon: AlertTriangle
    },
    urgent: {
      bg: "bg-[#C5AA53]/20",
      border: "border-[#C5AA53]/40",
      text: "text-[#C5AA53]",
      icon: Clock
    },
    warning: {
      bg: "bg-[#C5AA53]/10",
      border: "border-[#C5AA53]/30",
      text: "text-[#C5AA53]",
      icon: Clock
    },
    normal: {
      bg: "bg-[#1B1B1B]",
      border: "border-[#C5AA53]/20",
      text: "text-[#B9B3A7]",
      icon: CheckCircle
    }
  };

  const style = styles[urgency];
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl ${style.bg} border ${style.border}`}
    >
      <Icon className={`w-5 h-5 ${style.text} flex-shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${style.text}`}>
          {isLocked ? "Deadline verstreken" : "Deadline"}
        </p>
        <p className="text-xs text-[#B9B3A7]/70 truncate">
          {formatDeadline()}
        </p>
      </div>
      {!isLocked && hoursRemaining > 0 && (
        <div className="text-right">
          <p className={`text-sm font-bold ${style.text}`}>
            {daysRemaining > 0 ? `${daysRemaining}d` : `${hoursRemaining}u`}
          </p>
          <p className="text-xs text-[#B9B3A7]/50">resterend</p>
        </div>
      )}
    </motion.div>
  );
}