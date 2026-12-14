// Which installer to offer. Phones and tablets get none: the button then stays on the releases page.
export function detectOs(userAgent, touchPoints = 0) {
  if (/android|iphone|ipad|ipod|cros/i.test(userAgent)) return null;
  if (/macintosh/i.test(userAgent)) return touchPoints > 1 ? null : 'mac'; // iPadOS says it is a Mac
  if (/windows/i.test(userAgent)) return 'windows';
  if (/linux/i.test(userAgent)) return 'linux';
  return null;
}
