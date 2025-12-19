import React from "react";
import { MapPin, Calendar, Clock, Users } from "lucide-react";
import { motion } from "framer-motion";
import DeadlineBadge from "./DeadlineBadge";

export default function GroupHeader({ group, status }) {
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const infoItems = [
    { icon: MapPin, label: group.restaurant },
    { icon: Calendar, label: formatDate(group.date) },
    { icon: Clock, label: `${group.time} uur` },
    { icon: Users, label: `${group.expected_guests} gasten` }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="bg-[#1B1B1B] rounded-2xl p-5 border border-[#C5AA53]/10">
        <div className="grid grid-cols-2 gap-4">
          {infoItems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[#C5AA53]/10 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-[#C5AA53]" />
              </div>
              <span className="text-sm text-[#F7F3E8] truncate">{item.label}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <DeadlineBadge deadline={group.deadline} status={status} />
    </motion.div>
  );
}