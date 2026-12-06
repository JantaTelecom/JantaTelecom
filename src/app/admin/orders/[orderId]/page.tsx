import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdminOrderDetailClient } from "@/components/AdminOrderDetailClient";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  return (
    <div className="min-h-screen flex flex-col bg-[#f6fbf8]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminOrderDetailClient orderId={decodeURIComponent(orderId)} />
      </main>
      <Footer />
    </div>
  );
}
