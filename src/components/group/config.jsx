// El Gaucho Groepsbestellingen - Configuration

export const CONFIG = {
  // Restaurant Contact
  RESTAURANT_NAME: "El Gaucho",
  RESTAURANT_PHONE: "+31 20 123 4567",
  
  // n8n Webhook (requires backend functions)
  N8N_WEBHOOK_URL: "https://n8n.elgaucho.nl/webhook/group/order-updated",
  
  // Theme Colors (El Gaucho Branding)
  COLORS: {
    BLACK: "#0F0F0F",
    CHARCOAL: "#1B1B1B",
    GOLD: "#C5AA53",
    CREAM: "#F7F3E8",
    RED: "#8B1E1E",
    SMOKE: "#B9B3A7"
  },
  
  // Lock time before reservation (hours)
  LOCK_HOURS_BEFORE: 24
};

// Menu Configuration
export const MENU_CONFIGS = {
  "EG-GROUPMENU-V1": {
    sections: [
      {
        key: "starter",
        label: "Voorgerecht",
        required: false,
        options: [
          { id: "none", label: "Geen voorgerecht" },
          { id: "carpaccio", label: "Carpaccio van rund" },
          { id: "burrata", label: "Burrata met tomaat" },
          { id: "soup", label: "Soep van de dag" },
          { id: "salad", label: "Gemengde salade" }
        ]
      },
      {
        key: "main",
        label: "Hoofdgerecht",
        required: true,
        options: [
          { id: "ribeye_300", label: "Ribeye 300g", needsDoneness: true },
          { id: "ribeye_400", label: "Ribeye 400g", needsDoneness: true },
          { id: "tenderloin_200", label: "Ossenhaas 200g", needsDoneness: true },
          { id: "entrecote_300", label: "Entrecote 300g", needsDoneness: true },
          { id: "salmon", label: "Gegrilde zalm", needsDoneness: false },
          { id: "chicken", label: "Gegrilde kip", needsDoneness: false },
          { id: "vegetarian", label: "Vegetarisch gerecht van de dag", needsDoneness: false }
        ]
      },
      {
        key: "doneness",
        label: "Bereidingswijze",
        required: true,
        requiredIf: "main.needsDoneness",
        options: [
          { id: "rare", label: "Rare (rood)" },
          { id: "medium_rare", label: "Medium rare (rosé)" },
          { id: "medium", label: "Medium" },
          { id: "medium_well", label: "Medium well" },
          { id: "well_done", label: "Well done (doorbakken)" }
        ]
      },
      {
        key: "sides",
        label: "Bijgerechten",
        required: false,
        max: 2,
        options: [
          { id: "fries", label: "Frieten" },
          { id: "baked_potato", label: "Gepofte aardappel" },
          { id: "vegetables", label: "Gegrilde groenten" },
          { id: "salad", label: "Salade" },
          { id: "rice", label: "Rijst" },
          { id: "mashed", label: "Puree" }
        ]
      },
      {
        key: "sauce",
        label: "Saus",
        required: false,
        options: [
          { id: "none", label: "Geen saus" },
          { id: "pepper", label: "Pepersaus" },
          { id: "mushroom", label: "Champignonsaus" },
          { id: "bearnaise", label: "Béarnaisesaus" },
          { id: "garlic", label: "Knoflooksaus" },
          { id: "chimichurri", label: "Chimichurri" }
        ]
      },
      {
        key: "dessert",
        label: "Nagerecht",
        required: false,
        options: [
          { id: "none", label: "Geen nagerecht" },
          { id: "tiramisu", label: "Tiramisu" },
          { id: "ice_cream", label: "Huisgemaakt ijs" },
          { id: "creme_brulee", label: "Crème brûlée" },
          { id: "chocolate_cake", label: "Chocoladetaart" },
          { id: "cheese_plate", label: "Kaasbord" }
        ]
      }
    ]
  }
};

export const DIET_OPTIONS = [
  { id: "vegetarian", label: "Vegetarisch", icon: "🌱" },
  { id: "vegan", label: "Veganistisch", icon: "🌿" },
  { id: "gluten_free", label: "Glutenvrij", icon: "🌾" },
  { id: "lactose_free", label: "Lactosevrij", icon: "🥛" },
  { id: "halal", label: "Halal", icon: "☪️" },
  { id: "kosher", label: "Koosjer", icon: "✡️" }
];

export const getMenuConfig = (version) => {
  return MENU_CONFIGS[version] || MENU_CONFIGS["EG-GROUPMENU-V1"];
};