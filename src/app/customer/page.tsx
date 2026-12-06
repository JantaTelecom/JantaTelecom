import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CustomerPortalClient } from "@/components/CustomerPortalClient";

export default function CustomerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f6fbf8]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CustomerPortalClient />
      </main>
      <Footer />
    </div>
  );
}
