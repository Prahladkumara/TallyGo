import "./globals.css";
import ActiveTripHUD from "@/components/ActiveTripHUD";
import AuthGate from "@/components/AuthGate";
import ChatAssistant from "@/components/ChatAssistant";
import { AuthProvider } from "@/context/AuthContext";
import { TripProvider } from "@/context/TripContext";
export const metadata = { title: "TallyGo", description: "Track, split, and settle group trip expenses" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <AuthProvider>
          <AuthGate>
            <TripProvider>
              <ActiveTripHUD>{children}</ActiveTripHUD>
              <ChatAssistant />
            </TripProvider>
          </AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}