import Image from "next/image";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <Image
      src="/images/whatsapp.png"
      alt=""
      width={20}
      height={20}
      className={className}
      aria-hidden="true"
    />
  );
}
