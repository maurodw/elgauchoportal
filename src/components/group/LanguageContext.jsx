import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  nl: {
    // Landing page
    groupOrders: "Groepsbestellingen",
    fillMenuPreference: "Vul je menuvoorkeur in met je Groepsbestelling ID",
    groupOrderId: "Groepsbestelling ID",
    example: "bijv. EG-7K2P9Q4M1A",
    continue: "Verder",
    receivedFromOrganizer: "Deze ID krijg je van de organisator of het restaurant.",
    invalidToken: "Ongeldige of verlopen ID. Controleer de code of neem contact op met El Gaucho.",
    errorOccurred: "Er is een fout opgetreden. Probeer het opnieuw.",
    
    // Group Order Editor
    loading: "Laden...",
    notFound: "Niet gevonden",
    notFoundDesc: "Deze groepsbestelling bestaat niet of is verlopen.",
    retry: "Opnieuw proberen",
    saved: "Opgeslagen ✅",
    people: "Personen",
    person: "Persoon",
    emptySlot: "Nog leeg — klik om in te vullen",
    lockedMessage: "Deze bestelling is vergrendeld. Neem contact op met het restaurant voor wijzigingen.",
    clickToEdit: "Klik op een persoon om de menuvoorkeur in te vullen of te wijzigen.",
    lockedGroup: "Deze groep is vergrendeld. Wijzigingen alleen via het restaurant.",
    
    // Group Header
    deadlinePassed: "Deadline verstreken",
    changesAllowed: "Wijzigingen mogelijk",
    modifyUntil: "Wijzigen tot",
    location: "Locatie",
    guests: "Gasten",
    date: "Datum",
    time: "Tijd",
    progress: "Voortgang",
    filledDetails: "personen hebben details ingevuld",
    
    // Person Editor
    editPerson: "Persoon bewerken",
    guestDetails: "Gastgegevens",
    name: "Naam",
    namePlaceholder: "Je naam",
    emailOptional: "E-mail (optioneel)",
    emailPlaceholder: "je@email.nl",
    menuChoice: "Menukeuze",
    dietaryPreferences: "Dieetvoorkeuren",
    vegetarian: "Vegetarisch",
    vegan: "Veganistisch",
    glutenFree: "Glutenvrij",
    lactoseFree: "Lactosevrij",
    allergies: "Allergieën & Intoleranties",
    allergiesPlaceholder: "Bijv. noten, schaaldieren, etc.",
    additionalNotes: "Aanvullende opmerkingen",
    notesPlaceholder: "Bijv. speciale wensen...",
    cancel: "Annuleren",
    save: "Opslaan",
    saving: "Opslaan...",
    
    // Menu sections
    starter: "Voorgerecht",
    main: "Hoofdgerecht",
    doneness: "Bereidingswijze",
    sides: "Bijgerechten",
    sauce: "Saus",
    dessert: "Nagerecht",
    selectOption: "Kies een optie",
    max2: "Maximaal 2",
    
    // Validation
    fillName: "Vul je naam in.",
    chooseMain: "Kies een hoofdgerecht.",
    chooseDoneness: "Kies een bereidingswijze voor je biefstuk.",
  },
  en: {
    // Landing page
    groupOrders: "Group Orders",
    fillMenuPreference: "Enter your menu preferences with your Group Order ID",
    groupOrderId: "Group Order ID",
    example: "e.g. EG-7K2P9Q4M1A",
    continue: "Continue",
    receivedFromOrganizer: "You will receive this ID from the organizer or restaurant.",
    invalidToken: "Invalid or expired ID. Check the code or contact El Gaucho.",
    errorOccurred: "An error occurred. Please try again.",
    
    // Group Order Editor
    loading: "Loading...",
    notFound: "Not Found",
    notFoundDesc: "This group order does not exist or has expired.",
    retry: "Try Again",
    saved: "Saved ✅",
    people: "People",
    person: "Person",
    emptySlot: "Empty — click to fill",
    lockedMessage: "This order is locked. Contact the restaurant for changes.",
    clickToEdit: "Click on a person to enter or modify menu preferences.",
    lockedGroup: "This group is locked. Changes only through the restaurant.",
    
    // Group Header
    deadlinePassed: "Deadline Passed",
    changesAllowed: "Changes Allowed",
    modifyUntil: "Modify until",
    location: "Location",
    guests: "Guests",
    date: "Date",
    time: "Time",
    progress: "Progress",
    filledDetails: "people filled their details",
    
    // Person Editor
    editPerson: "Edit Person",
    guestDetails: "Guest Details",
    name: "Name",
    namePlaceholder: "Your name",
    emailOptional: "Email (optional)",
    emailPlaceholder: "you@email.com",
    menuChoice: "Menu Choice",
    dietaryPreferences: "Dietary Preferences",
    vegetarian: "Vegetarian",
    vegan: "Vegan",
    glutenFree: "Gluten-free",
    lactoseFree: "Lactose-free",
    allergies: "Allergies & Intolerances",
    allergiesPlaceholder: "E.g. nuts, shellfish, etc.",
    additionalNotes: "Additional Notes",
    notesPlaceholder: "E.g. special requests...",
    cancel: "Cancel",
    save: "Save",
    saving: "Saving...",
    
    // Menu sections
    starter: "Starter",
    main: "Main Course",
    doneness: "Cooking Style",
    sides: "Sides",
    sauce: "Sauce",
    dessert: "Dessert",
    selectOption: "Select option",
    max2: "Max 2",
    
    // Validation
    fillName: "Please enter your name.",
    chooseMain: "Please choose a main course.",
    chooseDoneness: "Please choose a cooking style for your steak.",
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('elgaucho_language') || 'nl';
  });

  useEffect(() => {
    localStorage.setItem('elgaucho_language', language);
  }, [language]);

  const t = (key) => translations[language][key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}