import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXO · Centro de control para pymes",
  description: "Control operativo de compromisos, clientes y dinero en riesgo.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
