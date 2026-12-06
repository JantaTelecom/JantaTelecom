import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/**
 * Resolves a writable root directory across both local Node servers (workspace root)
 * and read-only serverless platforms such as Vercel (`/var/task` -> `/tmp/janta-telecom`).
 */
export function getWritableRoot(): string {
  if (process.env.JANTA_DATA_ROOT) {
    return process.env.JANTA_DATA_ROOT;
  }

  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), "janta-telecom");
  }

  const localRoot = process.cwd();
  try {
    fs.accessSync(localRoot, fs.constants.W_OK);
    return localRoot;
  } catch {
    return path.join(os.tmpdir(), "janta-telecom");
  }
}

export function getDataDir(): string {
  return path.join(getWritableRoot(), "data");
}

export function getStorageRoot(): string {
  return path.join(getWritableRoot(), "storage");
}
