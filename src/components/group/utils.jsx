// Utility functions for group orders

export const generateGroupToken = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = 'EG-';
  for (let i = 0; i < 12; i++) {
    if (i > 0 && i % 4 === 0) token += '-';
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
};

export const calculateLockTime = (reservationTime) => {
  const date = new Date(reservationTime);
  date.setHours(date.getHours() - 24);
  return date.toISOString();
};

export const isLocked = (lockTime) => {
  return new Date() >= new Date(lockTime);
};

export const formatDateTime = (dateTimeString) => {
  return new Date(dateTimeString).toLocaleString("nl-NL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

export const formatDate = (dateTimeString) => {
  return new Date(dateTimeString).toLocaleDateString("nl-NL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
};

export const formatTime = (dateTimeString) => {
  return new Date(dateTimeString).toLocaleTimeString("nl-NL", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

export const getPersonSummary = (person, menuConfig) => {
  if (!person || !person.name) {
    return "Nog leeg — klik om in te vullen";
  }

  const parts = [];
  
  // Add main course
  if (person.main) {
    const mainOption = menuConfig.sections
      .find(s => s.key === "main")
      ?.options.find(o => o.id === person.main);
    if (mainOption) {
      parts.push(mainOption.label.split(' ')[0]); // First word only
    }
  }

  // Add doneness if present
  if (person.doneness) {
    const donenessOption = menuConfig.sections
      .find(s => s.key === "doneness")
      ?.options.find(o => o.id === person.doneness);
    if (donenessOption) {
      parts.push(donenessOption.label);
    }
  }

  return parts.join(" – ") || "Keuze gemaakt";
};

export const getProgressStats = (people, partySize) => {
  const filled = people.filter(p => p.name && p.main).length;
  const missing = partySize - filled;
  const percentage = Math.round((filled / partySize) * 100);
  
  return { filled, missing, percentage };
};

export const validatePersonData = (data, menuConfig) => {
  const errors = [];

  if (!data.name || !data.name.trim()) {
    errors.push("Vul je naam in.");
  }

  if (!data.main) {
    errors.push("Kies een hoofdgerecht.");
  }

  // Check if doneness is required
  const mainOption = menuConfig.sections
    .find(s => s.key === "main")
    ?.options.find(o => o.id === data.main);
  
  if (mainOption?.needsDoneness && !data.doneness) {
    errors.push("Kies een bereidingswijze voor je biefstuk.");
  }

  return errors;
};