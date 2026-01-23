export function getBucketNameFromUrl(bucketUrl?: string | null): string {
  if (!bucketUrl) {
    return "";
  }

  try {
    const url = new URL(bucketUrl);
    const hostname = url.hostname.toLowerCase();

    if (hostname.includes("blob.core.windows.net")) {
      const pathSegment = url.pathname.replace(/^\/+/, "").split("/")[0];
      return pathSegment || "";
    }

    if (hostname.includes("digitaloceanspaces.com")) {
      return url.hostname.split(".")[0] || "";
    }

    const pathSegment = url.pathname.replace(/^\/+/, "").split("/")[0];
    return pathSegment || url.hostname.split(".")[0] || "";
  } catch (error) {
    console.error("Error parsing bucket URL:", error);
    return "";
  }
}
