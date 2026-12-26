import "@fontsource-variable/inter/index.css";
import "./style.css";
export const metadata = { title: "Terai Pocket · Your money, understood." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
