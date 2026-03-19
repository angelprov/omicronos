import { cookies } from "next/headers";

export type Locale = "en" | "el";

const dict: Record<Locale, Record<string, string>> = {
  en: {
    Dashboard: "Dashboard",
    CRM: "CRM",
    Clients: "Clients",
    Projects: "Projects",
    Tickets: "Tickets",
    Chat: "Chat",
    "AI Workspace": "AI Workspace",
    "AI Control Center": "AI Control Center",
    "Command Center": "Command Center",
    Automations: "Automations",
    Notifications: "Notifications",
    Settings: "Settings",
    "Quick create": "Quick create",
    "No alerts": "No alerts",
    alerts: "alerts",
    "Agency Operations + AI": "Agency Operations + AI",
    "Operating system for a lean agency": "Operating system for a lean agency",
  },
  el: {
    Dashboard: "Πίνακας Ελέγχου",
    CRM: "CRM",
    Clients: "Πελάτες",
    Projects: "Έργα",
    Tickets: "Αιτήματα",
    Chat: "Συνομιλία",
    "AI Workspace": "Χώρος AI",
    "AI Control Center": "Κέντρο Ελέγχου AI",
    "Command Center": "Κέντρο Εντολών",
    Automations: "Αυτοματισμοί",
    Notifications: "Ειδοποιήσεις",
    Settings: "Ρυθμίσεις",
    "Quick create": "Γρήγορη δημιουργία",
    "No alerts": "Χωρίς ειδοποιήσεις",
    alerts: "ειδοποιήσεις",
    "Agency Operations + AI": "Λειτουργίες Agency + AI",
    "Operating system for a lean agency": "Λειτουργικό σύστημα για lean agency",
  },
};

export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  const raw = jar.get("agency_os_locale")?.value;
  return raw === "el" ? "el" : "en";
}

export function t(locale: Locale, key: string) {
  return dict[locale][key] ?? key;
}
