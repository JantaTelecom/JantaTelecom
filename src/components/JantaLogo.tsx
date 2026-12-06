import { JANTA_CONTACT } from "@/lib/constants";

export function JantaLogo({
  compact = false,
  large = false,
}: {
  compact?: boolean;
  large?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      {/* JT Swoosh Emblem matching reference */}
      <svg
        viewBox="0 0 64 46"
        className={
          large
            ? "h-12 w-16 shrink-0"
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

      <div className="whitespace-nowrap">
        <div
          className={`font-black tracking-tight text-[#083d20] leading-none ${
            large ? "text-xl sm:text-2xl" : "text-base sm:text-lg"
          }`}
        >
          {JANTA_CONTACT.brandName}
        </div>
        <div
          className={`font-semibold text-[#15803d] mt-1 leading-none ${
            large ? "text-xs sm:text-sm" : "text-[11px]"
          }`}
        >
          {JANTA_CONTACT.tagline}
        </div>
      </div>
    </div>
  );
}
