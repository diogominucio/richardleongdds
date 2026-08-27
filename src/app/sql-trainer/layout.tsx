import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Treino AI-Native SQL | Meta Scaled Business Growth",
  description:
    "Simulador de entrevista de SQL com banco SQLite rodando no navegador: fundamentos, 30 exercícios corrigidos automaticamente, 5 cases cronometrados e módulo de AI Fluency.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  // The SQL editor needs pinch-zoom to stay usable on small screens.
  maximumScale: 5,
};

export default function SqlTrainerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
