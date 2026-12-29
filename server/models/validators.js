export function isWebUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isAssetUrl(value) {
  return isWebUrl(value) || value === "/resume" || /^\/(?:uploads|images)\/[A-Za-z0-9._-]+$/.test(value);
}
