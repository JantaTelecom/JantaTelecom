import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export default function AdminPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f6fbf8]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminDashboardClient />
      </main>
      <Footer />
    </div>
  );
}
