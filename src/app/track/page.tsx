import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TrackOrderClient } from "@/components/TrackOrderClient";

export default function TrackPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f6fbf8]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-block rounded-full bg-emerald-100 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-[#084c27]">
            Live Application Tracking
          </span>
          <h1 className="mt-2 text-2xl sm:text-4xl font-black text-slate-900">
            Track Your PAN Card Order
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter your automatic Janta Telecom Order ID to check verification,
            authorized provider filing, and acknowledgement slip status.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl rounded-3xl border border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading tracker...
            </div>
          }
        >
          <TrackOrderClient />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
