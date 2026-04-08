import "./globals.css";
import Navbar from "@/components/Navbar";
import ChatWidget from "@/components/ChatWidget";

export const metadata = {
  title: "KAMIL SHOP | Premium Digital Store",
  description: "Marketplace digital mewah dan terpercaya",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 pt-24 pb-12">{children}</main>
        <ChatWidget />
      </body>
    </html>
  );
}
