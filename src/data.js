export const COLUMNS = [
  { id: "urgence", title: "🚨 URGENCE", color: "#DC2626" },
  { id: "lundi", title: "Lundi", color: "#8B5CF6" },
  { id: "mardi", title: "Mardi", color: "#6366F1" },
  { id: "mercredi", title: "Mercredi", color: "#3B82F6" },
  { id: "jeudi", title: "Jeudi", color: "#0EA5E9" },
  { id: "vendredi", title: "Vendredi", color: "#14B8A6" },
  { id: "samedi", title: "Samedi", color: "#F59E0B" },
  { id: "dimanche", title: "Dimanche", color: "#F97316" },
  { id: "pending", title: "En attente", color: "#6C567B" },
  { id: "watch", title: "Surveillance", color: "#64748B" },
];
export const PAPER_LEVELS = [
  { id: "ok", label: "OK", icon: "🟢", color: "#22C55E", bg: "rgba(34,197,94,0.1)" },
  { id: "moyen", label: "Moyen", icon: "🟠", color: "#F59E0B", bg: "rgba(245,158,11,0.1)" },
  { id: "faible", label: "Faible", icon: "🔴", color: "#EF4444", bg: "rgba(239,68,68,0.1)" },
];
export const MACHINE_STATUS = [
  { id: "ok", label: "OK", color: "#22C55E", icon: "✅" },
  { id: "a_surveiller", label: "À surveiller", color: "#F59E0B", icon: "👁" },
  { id: "intervention", label: "Intervention", color: "#EF4444", icon: "🔧" },
  { id: "hs", label: "Hors service", color: "#6B7280", icon: "⛔" },
];
export const PRIORITIES = [
  { id: 1, label: "Priorité 1", desc: "CA élevé", color: "#DC2626", bg: "rgba(220,38,38,0.08)" },
  { id: 2, label: "Priorité 2", desc: "Intermédiaire", color: "#F59E0B", bg: "rgba(245,158,11,0.08)" },
  { id: 3, label: "Priorité 3", desc: "Faible", color: "#22C55E", bg: "rgba(34,197,94,0.08)" },
];
export const TASK_TYPES = ["Changement de papier","Changement de consommables","Changement Quibix / câble","Changement batteries","Changement multiprise","Remplacement batteries + face avant","Batteries + serrure","Réparation appareil photo","Installation imprimante","Surveillance papier","Autre"];
export const TASK_STATUS = [
  { id: "todo", label: "À faire", color: "#94A3B8", icon: "⬜" },
  { id: "in_progress", label: "En cours", color: "#3B82F6", icon: "🔄" },
  { id: "done", label: "Terminée", color: "#22C55E", icon: "✅" },
  { id: "cancelled", label: "Annulée", color: "#6B7280", icon: "❌" },
];
export const ROLES = [
  { id: "admin", label: "Administrateur", color: "#DC2626", icon: "👑" },
  { id: "manager", label: "Manager", color: "#F59E0B", icon: "📋" },
  { id: "tech", label: "Technicien", color: "#3B82F6", icon: "🔧" },
];
export const INSTALL_STATUS = [
  { id: "planned", label: "Planifiée", color: "#3B82F6", icon: "📅" },
  { id: "in_progress", label: "En cours", color: "#F59E0B", icon: "🔄" },
  { id: "done", label: "Terminée", color: "#22C55E", icon: "✅" },
  { id: "cancelled", label: "Annulée", color: "#6B7280", icon: "❌" },
];
export const AVATAR_COLORS = ["#8B5CF6","#3B82F6","#14B8A6","#F59E0B","#EF4444","#F97316","#EC4899","#6366F1","#10B981","#E11D48"];

export const DEFAULT_USERS = [
  { id: "u0", firstName: "Ethan", lastName: "G.", email: "ethan@extranet.com", phone: "", password: "admin123", role: "admin", zone: "Paris", color: "#DC2626" },
  { id: "u1", firstName: "Kenny", lastName: "", email: "kenny@extranet.com", phone: "", password: "tech123", role: "tech", zone: "Paris Centre", color: "#8B5CF6" },
  { id: "u2", firstName: "Jossko", lastName: "", email: "jossko@extranet.com", phone: "", password: "tech123", role: "tech", zone: "Paris", color: "#3B82F6" },
  { id: "u3", firstName: "Fardeen", lastName: "", email: "fardeen@extranet.com", phone: "", password: "tech123", role: "tech", zone: "Paris", color: "#14B8A6" },
  { id: "u4", firstName: "Clara", lastName: "", email: "clara@extranet.com", phone: "", password: "tech123", role: "tech", zone: "Paris", color: "#F59E0B" },
  { id: "u5", firstName: "Lisa", lastName: "", email: "lisa@extranet.com", phone: "", password: "tech123", role: "tech", zone: "Paris", color: "#EF4444" },
  { id: "u6", firstName: "Nassim", lastName: "", email: "nassim@extranet.com", phone: "", password: "tech123", role: "tech", zone: "Paris", color: "#F97316" },
];

export const DEFAULT_TASKS = [
  { id: "t1", col: "lundi", site: "Café Oz Rooftop", type: "Changement Quibix / câble", details: "Remplacement du Quibix et du câble.", rouleaux: 125, techId: "u1", time: "14h00", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t2", col: "mardi", site: "211", type: "Changement de papier", details: "Intervention urgente — fenêtre 10h–17h.", rouleaux: 32, techId: "u1", time: "10h00", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t3", col: "mardi", site: "Café Oz GB", type: "Changement de papier", details: "Pas besoin de prévenir le client.", rouleaux: 71, techId: "u2", time: "", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t4", col: "mardi", site: "L'Indians", type: "Changement de consommables", details: "Client prévenu.", rouleaux: null, techId: "u3", time: "13h00", clientInfo: true, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t5", col: "vendredi", site: "Mama Shelter Lille", type: "Changement de papier", details: "Voir avec le client.", rouleaux: 110, techId: "", time: "", clientInfo: false, createdAt: "2026-05-10", status: "todo", photos: [], notes: "" },
  { id: "t6", col: "vendredi", site: "Boum Boum", type: "Changement multiprise", details: "Remplacement multiprise.", rouleaux: null, techId: "", time: "", clientInfo: false, createdAt: "2026-05-10", status: "todo", photos: [], notes: "" },
  { id: "t7", col: "vendredi", site: "Chez Prince", type: "Remplacement batteries + face avant", details: "Forex en fabrication.", rouleaux: null, techId: "u4", time: "", clientInfo: false, createdAt: "2026-05-09", status: "todo", photos: [], notes: "" },
  { id: "t8", col: "vendredi", site: "Metropolis", type: "Changement batteries", details: "Demande client. Forex en fab.", rouleaux: null, techId: "", time: "", clientInfo: false, createdAt: "2026-05-09", status: "todo", photos: [], notes: "" },
  { id: "t9", col: "vendredi", site: "Mobby", type: "Batteries + serrure", details: "Forex en fabrication.", rouleaux: null, techId: "", time: "", clientInfo: false, createdAt: "2026-05-09", status: "todo", photos: [], notes: "" },
  { id: "t10", col: "pending", site: "Blackout", type: "Réparation appareil photo", details: "Photos floues — voir Nassim.", rouleaux: null, techId: "u6", time: "", clientInfo: false, createdAt: "2026-05-08", status: "todo", photos: [], notes: "" },
  { id: "t11", col: "pending", site: "Vogue", type: "Réparation appareil photo", details: "Resoudage + WiFi.", rouleaux: null, techId: "u6", time: "", clientInfo: false, createdAt: "2026-05-08", status: "todo", photos: [], notes: "" },
  { id: "t12", col: "pending", site: "Belamour", type: "Installation imprimante", details: "Câble envoyé à Lisa.", rouleaux: null, techId: "u5", time: "", clientInfo: false, createdAt: "2026-05-08", status: "todo", photos: [], notes: "" },
  { id: "t13", col: "watch", site: "Coyote", type: "Surveillance papier", details: "OK.", rouleaux: 91, techId: "", time: "", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t14", col: "watch", site: "Club Saint-Germain", type: "Surveillance papier", details: "OK.", rouleaux: 116, techId: "", time: "", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t15", col: "watch", site: "Mezzanine", type: "Surveillance papier", details: "OK.", rouleaux: 131, techId: "", time: "", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t16", col: "watch", site: "Network", type: "Surveillance papier", details: "Surveiller.", rouleaux: 57, techId: "", time: "", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t17", col: "watch", site: "Mélomane", type: "Surveillance papier", details: "Surveiller.", rouleaux: 64, techId: "", time: "", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
  { id: "t18", col: "watch", site: "Réservoir", type: "Surveillance papier", details: "OK.", rouleaux: 104, techId: "", time: "", clientInfo: false, createdAt: "2026-05-11", status: "todo", photos: [], notes: "" },
];

export const DEFAULT_MACHINES = [
  { id: "m1", site: "Café Oz Rooftop", zone: "Grande Salle", paper: "ok", status: "ok", rouleaux: 125, notes: "", lastCheck: "2026-05-11", checkedBy: "u1", priority: 1, avgWeekly: 15, contact: "", phone: "", hours: "", photos: [] },
  { id: "m2", site: "211", zone: "Principal", paper: "faible", status: "intervention", rouleaux: 32, notes: "Urgence papier", lastCheck: "2026-05-11", checkedBy: "u1", priority: 1, avgWeekly: 20, contact: "", phone: "", hours: "", photos: [] },
  { id: "m3", site: "Café Oz GB", zone: "Principal", paper: "moyen", status: "a_surveiller", rouleaux: 71, notes: "", lastCheck: "2026-05-11", checkedBy: "u2", priority: 2, avgWeekly: 12, contact: "", phone: "", hours: "", photos: [] },
  { id: "m4", site: "L'Indians", zone: "Principal", paper: "ok", status: "ok", rouleaux: null, notes: "Conso effectué", lastCheck: "2026-05-11", checkedBy: "u3", priority: 2, avgWeekly: 10, contact: "", phone: "", hours: "", photos: [] },
  { id: "m5", site: "Mama Shelter Lille", zone: "Principal", paper: "ok", status: "a_surveiller", rouleaux: 110, notes: "", lastCheck: "2026-05-10", checkedBy: "", priority: 1, avgWeekly: 18, contact: "", phone: "", hours: "", photos: [] },
  { id: "m6", site: "Boum Boum", zone: "Principal", paper: "ok", status: "intervention", rouleaux: null, notes: "Multiprise", lastCheck: "2026-05-10", checkedBy: "", priority: 3, avgWeekly: 8, contact: "", phone: "", hours: "", photos: [] },
  { id: "m7", site: "Chez Prince", zone: "Principal", paper: "ok", status: "intervention", rouleaux: null, notes: "Batteries + Forex", lastCheck: "2026-05-09", checkedBy: "u4", priority: 1, avgWeekly: 22, contact: "", phone: "", hours: "", photos: [] },
  { id: "m8", site: "Metropolis", zone: "Principal", paper: "ok", status: "intervention", rouleaux: null, notes: "Batteries client", lastCheck: "2026-05-09", checkedBy: "", priority: 2, avgWeekly: 14, contact: "", phone: "", hours: "", photos: [] },
  { id: "m9", site: "Mobby", zone: "Principal", paper: "ok", status: "intervention", rouleaux: null, notes: "Batteries + serrure", lastCheck: "2026-05-09", checkedBy: "", priority: 3, avgWeekly: 6, contact: "", phone: "", hours: "", photos: [] },
  { id: "m10", site: "Blackout", zone: "Principal", paper: "ok", status: "hs", rouleaux: null, notes: "Photo défaillant", lastCheck: "2026-05-08", checkedBy: "u6", priority: 2, avgWeekly: 10, contact: "", phone: "", hours: "", photos: [] },
  { id: "m11", site: "Vogue", zone: "Loge", paper: "ok", status: "hs", rouleaux: null, notes: "Équerre + WiFi", lastCheck: "2026-05-08", checkedBy: "", priority: 2, avgWeekly: 8, contact: "", phone: "", hours: "", photos: [] },
  { id: "m12", site: "Belamour", zone: "Principal", paper: "ok", status: "intervention", rouleaux: null, notes: "Imprimante manquante", lastCheck: "2026-05-08", checkedBy: "u5", priority: 3, avgWeekly: 5, contact: "", phone: "", hours: "", photos: [] },
  { id: "m13", site: "Coyote", zone: "Principal", paper: "ok", status: "ok", rouleaux: 91, notes: "", lastCheck: "2026-05-11", checkedBy: "", priority: 2, avgWeekly: 10, contact: "", phone: "", hours: "", photos: [] },
  { id: "m14", site: "Club Saint-Germain", zone: "Principal", paper: "ok", status: "ok", rouleaux: 116, notes: "", lastCheck: "2026-05-11", checkedBy: "", priority: 1, avgWeekly: 16, contact: "", phone: "", hours: "", photos: [] },
  { id: "m15", site: "Mezzanine", zone: "Principal", paper: "ok", status: "ok", rouleaux: 131, notes: "", lastCheck: "2026-05-11", checkedBy: "", priority: 2, avgWeekly: 12, contact: "", phone: "", hours: "", photos: [] },
  { id: "m16", site: "Network", zone: "Principal", paper: "faible", status: "a_surveiller", rouleaux: 57, notes: "", lastCheck: "2026-05-11", checkedBy: "", priority: 3, avgWeekly: 8, contact: "", phone: "", hours: "", photos: [] },
  { id: "m17", site: "Mélomane", zone: "Principal", paper: "moyen", status: "a_surveiller", rouleaux: 64, notes: "", lastCheck: "2026-05-11", checkedBy: "", priority: 3, avgWeekly: 7, contact: "", phone: "", hours: "", photos: [] },
  { id: "m18", site: "Réservoir", zone: "Principal", paper: "ok", status: "ok", rouleaux: 104, notes: "", lastCheck: "2026-05-11", checkedBy: "", priority: 2, avgWeekly: 10, contact: "", phone: "", hours: "", photos: [] },
];

export const DEFAULT_CLIENTS = [
  { id: "c1", name: "Café Oz", establishment: "Café Oz Rooftop", email: "", phone: "", address: "Paris", hours: "", techNotes: "", internalNotes: "" },
  { id: "c2", name: "211", establishment: "211", email: "", phone: "", address: "Paris", hours: "", techNotes: "", internalNotes: "" },
  { id: "c3", name: "L'Indians", establishment: "L'Indians", email: "", phone: "", address: "Paris", hours: "", techNotes: "", internalNotes: "" },
  { id: "c4", name: "Mama Shelter", establishment: "Mama Shelter Lille", email: "", phone: "", address: "Lille", hours: "", techNotes: "", internalNotes: "" },
  { id: "c5", name: "Chez Prince", establishment: "Chez Prince", email: "", phone: "", address: "Paris", hours: "", techNotes: "", internalNotes: "" },
];

export const DEFAULT_INSTALLATIONS = [];
export const DEFAULT_STOCK = [];

export const DEFAULT_CONSUMABLES = [
  { id: "paper", name: "Rouleaux papier", unit: "rouleaux", icon: "📜" },
  { id: "ink", name: "Cartouches encre", unit: "cartouches", icon: "🖨️" },
  { id: "cable", name: "Câbles", unit: "unités", icon: "🔌" },
  { id: "battery", name: "Batteries", unit: "unités", icon: "🔋" },
  { id: "multiprise", name: "Multiprises", unit: "unités", icon: "🔌" },
  { id: "quibix", name: "Quibix", unit: "unités", icon: "⚙️" },
];

export const DEFAULT_ZONES = [
  { id: "z1", country: "France", city: "Paris" },
  { id: "z2", country: "France", city: "Lille" },
  { id: "z3", country: "France", city: "Lyon" },
  { id: "z4", country: "France", city: "Marseille" },
  { id: "z5", country: "Espagne", city: "Ibiza" },
  { id: "z6", country: "Espagne", city: "Barcelone" },
  { id: "z7", country: "Espagne", city: "Madrid" },
];
