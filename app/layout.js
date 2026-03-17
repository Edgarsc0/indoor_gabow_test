import "./globals.css";

export const metadata = {
  title: "Gabow",
  description: "Navegación Indoor y Outdoor Interactiva",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
