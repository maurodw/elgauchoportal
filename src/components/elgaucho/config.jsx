// El Gaucho Groepsbestellingen - Configuration
// Update these values for your environment

export const CONFIG = {
  // n8n Webhook Endpoints
  N8N_DOMAIN: "https://n8n.elgaucho.nl",
  VALIDATE_ENDPOINT: "/webhook/group/validate",
  SUBMIT_ENDPOINT: "/webhook/group/submit",
  
  // Restaurant Contact
  RESTAURANT_PHONE: "+31 20 123 4567",
  RESTAURANT_NAME: "El Gaucho",
  
  // Theme Colors (El Gaucho Branding)
  COLORS: {
    BLACK: "#0F0F0F",
    CHARCOAL: "#1B1B1B",
    GOLD: "#C5AA53",
    CREAM: "#F7F3E8",
    RED: "#8B1E1E",
    SMOKE: "#B9B3A7"
  }
};

export const getValidateUrl = () => `${CONFIG.N8N_DOMAIN}${CONFIG.VALIDATE_ENDPOINT}`;
export const getSubmitUrl = () => `${CONFIG.N8N_DOMAIN}${CONFIG.SUBMIT_ENDPOINT}`;