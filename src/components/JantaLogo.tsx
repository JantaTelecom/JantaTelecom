import { JANTA_CONTACT } from "@/lib/constants";

export function JantaLogo({
  compact = false,
  large = false,
}: {
  compact?: boolean;
  large?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 min-w-0 max-w-full">
      {/* JT Swoosh Emblem matching reference */}
      <svg
        viewBox="0 0 64 46"
        className={
          large
            ? "h-11 w-14 sm:h-12 sm:w-16 shrink-0"
            : compact
            ? "h-9 w-12 shrink-0"
            : "h-10 w-14 shrink-0"
        }
        aria-hidden="true"
      >
        <path
          d="M6 31 C12 41, 37 42, 56 26"
          fill="none"
          stroke="#0e7a42"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M11 16 C22 6, 45 5, 57 12"
          fill="none"
          stroke="#15803d"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.75"
        />
        <text
          x="13"
          y="30"
          fill="#0b6e3b"
          fontFamily="Arial, Helvetica, sans-serif"
          fontWeight="900"
          fontStyle="italic"
          fontSize="26"
          letterSpacing="-1.5"
        >
          JT
        </text>
      </svg>

      <div className="min-w-0">
        <div
          className={`font-black tracking-tight text-[#083d20] leading-none whitespace-nowrap overflow-hidden text-ellipsis ${
            large ? "text-lg sm:text-xl" : "text-sm sm:text-lg"
          }`}
        >
          {JANTA_CONTACT.brandName}
        </div>
        <div
          className={`font-semibold text-[#15803d] mt-1 leading-snug ${
            large ? "text-xs" : "text-[11px] sm:text-xs truncate"
          }`}
        >
          {JANTA_CONTACT.tagline}
        </div>
      </div>
    </div>
  );
}
