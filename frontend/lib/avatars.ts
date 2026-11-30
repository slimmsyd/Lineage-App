const STORAGE_PATH = /^[A-Za-z0-9_-]+\/[A-Za-z0-9._-]+$/;

export function encodeAvatarId(storagePath: string) {
  return Buffer.from(storagePath, "utf8").toString("base64url");
}

export function decodeAvatarId(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("..")) {
    return null;
  }
  if (STORAGE_PATH.test(trimmed)) {
    return trimmed;
  }
  try {
    const decoded = Buffer.from(trimmed, "base64url").toString("utf8");
    if (STORAGE_PATH.test(decoded) && !decoded.includes("..")) {
      return decoded;
    }
  } catch {
    return null;
  }
  return null;
}

export function avatarObjectName(userId: string, filename: string) {
  const safeName = filename.replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 80) || "avatar";
  return `${userId}/${crypto.randomUUID()}-${safeName}`;
}

export function avatarOwnerId(storagePath: string) {
  return storagePath.split("/")[0] ?? "";
}
