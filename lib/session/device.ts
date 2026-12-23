/** Turns a User-Agent into "Browser on OS". Only reports what the header reliably states; otherwise "Unknown". */
export function describeDevice(ua: string | null): string {
  if (!ua) return "Unknown device";
  // Order matters: Edge/Opera/Chrome all contain "Chrome", Chrome contains "Safari".
  const browser =
    /Edg\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /Firefox\//.test(ua) || /FxiOS\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) || /CriOS\//.test(ua) ? "Chrome"
    : /Safari\//.test(ua) ? "Safari"
    : null;
  // iOS first: its UA also says "like Mac OS X". Chip is deliberately not reported (UAs don't reveal it).
  const os =
    /iPhone|iPad|iPod/.test(ua) ? "iOS"
    : /Android/.test(ua) ? "Android"
    : /Windows/.test(ua) ? "Windows"
    : /Mac OS X|Macintosh/.test(ua) ? "macOS"
    : /CrOS/.test(ua) ? "ChromeOS"
    : /Linux/.test(ua) ? "Linux"
    : null;
  if (browser && os) return `${browser} on ${os}`;
  return browser ?? os ?? "Unknown device";
}
