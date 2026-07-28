import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const metadata = {
  title: "Owner Portal",
  description: "Corporate Sports Club Owner Portal",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
