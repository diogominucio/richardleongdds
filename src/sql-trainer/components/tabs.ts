export type TabId = "inicio" | "fundamentos" | "drills" | "cases" | "ai" | "playground" | "cards";

export const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "inicio", label: "Início", icon: "◆" },
  { id: "fundamentos", label: "Base", icon: "≡" },
  { id: "drills", label: "Drills", icon: "⌘" },
  { id: "cases", label: "Cases", icon: "▶" },
  { id: "ai", label: "IA", icon: "✦" },
  { id: "playground", label: "SQL", icon: "⌸" },
  { id: "cards", label: "Cards", icon: "▤" },
];
