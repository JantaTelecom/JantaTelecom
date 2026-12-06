import Link from "next/link";
import { CheckCircle2, QrCode, ShieldAlert, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getServiceOrderByQrCode } from "@/lib/db";
import { generateQrSvg } from "@/lib/qrcode";

export const dynamic = "force-dynamic";

export default async function VerifyQrPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const order = getServiceOrderByQrCode(decodeURIComponent(code));
  const qrSvg = order
    ? await generateQrSvg(
        `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/verify/${order.qrVerificationCode}`
      )
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {!order ? (
          <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center space-y-4 shadow-sm">
            <ShieldAlert className="h-12 w-12 text-rose-600 mx-auto" />
            <h1 className="text-2xl font-black text-slate-900">
              Verification Record Not Found
            </h1>
            <p className="text-sm text-slate-600">
              No certificate record matches QR code{" "}
              <span className="font-mono font-bold">{code}</span>.
            </p>
            <Link
              href="/"
              className="inline-block rounded-full bg-[#0b6e3b] px-6 py-2.5 text-sm font-bold text-white"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl border-2 border-[#0b6e3b]/30 bg-white overflow-hidden shadow-lg">
            {/* Islamic Luxury Header Strip */}
            <div className="bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-bold text-amber-200">
                  <ShieldCheck className="h-4 w-4" />
                  Janta Telecom Digital QR Verification
                </div>
                <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-black">
                  Nikah Nama Online Verification
                </h1>
                <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
                  Certificate No.:{" "}
                  <span className="font-mono font-bold">
                    {order.certificateNumber || order.orderId}
                  </span>{" "}
                  • QR ID:{" "}
                  <span className="font-mono font-bold">
                    {order.qrVerificationCode}
                  </span>
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-black text-[#084c27] shrink-0">
                <CheckCircle2 className="h-4 w-4 text-[#0b6e3b]" />
                VERIFIED RECORD
              </div>
            </div>

            <div className="p-6 sm:p-8 grid gap-8 md:grid-cols-12 items-center">
              <div className="md:col-span-8 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  <div className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4">
                    <div className="text-[11px] font-bold uppercase text-slate-500">
                      Husband Name
                    </div>
                    <div className="mt-1 font-extrabold text-slate-900">
                      {order.formData.husbandName || order.applicantName}
                    </div>
                    {order.formData.husbandFatherName && (
                      <div className="text-xs text-slate-600 mt-0.5">
                        S/o {order.formData.husbandFatherName}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4">
                    <div className="text-[11px] font-bold uppercase text-slate-500">
                      Wife Name
                    </div>
                    <div className="mt-1 font-extrabold text-slate-900">
                      {order.formData.wifeName || "Verified Spouse"}
                    </div>
                    {order.formData.wifeFatherName && (
                      <div className="text-xs text-slate-600 mt-0.5">
                        D/o {order.formData.wifeFatherName}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4">
                    <div className="text-[11px] font-bold uppercase text-slate-500">
                      Date of Nikah
                    </div>
                    <div className="mt-1 font-mono font-bold text-slate-900">
                      {order.formData.nikahDate || "On Record"}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-emerald-100 bg-[#f8fcfa] p-4">
                    <div className="text-[11px] font-bold uppercase text-slate-500">
                      Place of Nikah
                    </div>
                    <div className="mt-1 font-bold text-slate-900">
                      {order.formData.nikahPlace || "Mumbai"}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 leading-relaxed">
                  <strong>Verification Notice:</strong> This QR verification
                  confirms a privately prepared and typed Nikah Nama document
                  issued by <strong>Janta Telecom</strong> (Order ID:{" "}
                  <span className="font-mono font-bold">{order.orderId}</span>). It
                  serves as Janta Telecom&apos;s digital document authenticity check
                  and is not a government civil marriage registry.
                </div>
              </div>

              <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
                {qrSvg ? (
                  <div
                    className="rounded-2xl border-2 border-emerald-200 bg-white p-3 shadow-xs"
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                  />
                ) : (
                  <QrCode className="h-24 w-24 text-[#0b6e3b]" />
                )}
                <div className="font-mono text-xs font-bold text-[#084c27]">
                  {order.qrVerificationCode}
                </div>
                <Link
                  href="/customer"
                  className="rounded-full bg-[#0b6e3b] px-5 py-2 text-xs font-bold text-white hover:bg-[#08522a]"
                >
                  Customer PDF Download
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
