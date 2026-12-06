import QRCode from "qrcode";

export async function generateQrSvg(targetUrl: string): Promise<string> {
  return QRCode.toString(targetUrl, {
    type: "svg",
    margin: 1,
    width: 200,
    color: {
      dark: "#083d20",
      light: "#ffffff",
    },
  });
}

export async function generateQrDataUrl(targetUrl: string): Promise<string> {
  return QRCode.toDataURL(targetUrl, {
    margin: 1,
    width: 240,
    color: {
      dark: "#083d20",
      light: "#ffffff",
    },
  });
}
