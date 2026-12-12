import "server-only";

import { ALLOWED_DOC_MIMES, MAX_DOC_BYTES } from "./storage";

export interface ImageKitAsset {
  fileId: string;
  url: string;
  filePath: string;
  name: string;
  mimeType?: string;
  size?: number;
}

function getImageKitConfig(): { endpoint: string; publicKey: string; privateKey: string } | null {
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim();
  const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY?.trim();
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  if (!endpoint || !publicKey || !privateKey) return null;
  return { endpoint, publicKey, privateKey };
}

export function isImageKitConfigured(): boolean {
  return Boolean(getImageKitConfig());
}

export async function uploadToImageKit(input: {
  file: File;
  folder: string;
  isPrivateFile?: boolean;
}): Promise<ImageKitAsset> {
  const config = getImageKitConfig();
  if (!config) throw new Error("ImageKit is not configured on the server.");
  if (!input.file.size || input.file.size > MAX_DOC_BYTES) {
    throw new Error("Uploaded file must be between 1 byte and 5MB.");
  }
  if (input.file.type && !ALLOWED_DOC_MIMES.has(input.file.type)) {
    throw new Error(`Unsupported file type (${input.file.type}).`);
  }

  const bytes = Buffer.from(await input.file.arrayBuffer());
  const body = new FormData();
  body.set("file", bytes.toString("base64"));
  body.set("fileName", input.file.name || "upload");
  body.set("folder", input.folder);
  body.set("useUniqueFileName", "true");
  body.set("isPrivateFile", String(input.isPrivateFile ?? false));

  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.privateKey}:`).toString("base64")}`,
    },
    body,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`ImageKit upload failed (${response.status}): ${detail.slice(0, 240)}`);
  }
  const result = (await response.json()) as Record<string, unknown>;
  return {
    fileId: String(result.fileId || ""),
    url: String(result.url || ""),
    filePath: String(result.filePath || ""),
    name: String(result.name || input.file.name || "upload"),
    mimeType: input.file.type || undefined,
    size: typeof result.size === "number" ? result.size : input.file.size,
  };
}

