import { CheckCircle2, Clock, FileCheck2, Send, AlertTriangle } from "lucide-react";
import { ORDER_STATUS_META } from "@/lib/constants";
import type { OrderEvent, OrderStatus } from "@/lib/types";

const STEPS = [
  { label: "Order Paid", icon: CheckCircle2 },
  { label: "Doc Verification", icon: FileCheck2 },
  { label: "Provider Filing", icon: Send },
  { label: "Slip Ready", icon: Clock },
];

export function OrderTimeline({
  status,
  events,
}: {
  status: OrderStatus;
  events: OrderEvent[];
}) {
  const meta = ORDER_STATUS_META[status];
  const isIssue = status === "REJECTED_ACTION_REQUIRED";

  return (
    <div className="space-y-5">
      {isIssue ? (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-sm">{meta.label}</div>
            <p className="text-xs text-rose-800 mt-0.5">{meta.description}</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STEPS.map((step, idx) => {
            const done = idx <= meta.stepIndex;
            const current = idx === meta.stepIndex;
            const Icon = step.icon;
            return (
              <div
                key={step.label}
                className={`rounded-xl border p-3 transition-all ${
                  done
                    ? "border-emerald-300 bg-emerald-50/90 text-emerald-950"
                    : "border-slate-200 bg-slate-50/70 text-slate-400"
                } ${current ? "ring-2 ring-emerald-500/30" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    Step {idx + 1}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${
                      done ? "text-[#0e713c]" : "text-slate-300"
                    }`}
                  />
                </div>
                <div className="mt-1.5 text-xs font-bold">{step.label}</div>
              </div>
            );
          })}
        </div>
      )}

      {events.length > 0 && (
        <div className="rounded-xl border border-emerald-100 bg-white p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Activity & Processing Log
          </h4>
          <ol className="relative border-s border-emerald-200 ml-2 space-y-4">
            {events.map((ev) => (
              <li key={ev.id} className="ms-5">
                <span className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#0e713c]" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">{ev.title}</span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {new Date(ev.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{ev.description}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
