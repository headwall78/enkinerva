/**
 * Where to hold a photo when its space has a different shape: the CSS object-position for the
 * hotspot set in Sanity Studio. Sanity measures the hotspot on the whole photo, but sends the
 * page only the cropped part, so the point is moved to match the crop.
 */
type Hotspot = { x?: number; y?: number };
type Crop = { top?: number; bottom?: number; left?: number; right?: number };

export function photoPosition(hotspot?: Hotspot | null, crop?: Crop | null): string {
  const along = (point = 0.5, start = 0, end = 0) =>
    Math.round(Math.min(1, Math.max(0, (point - start) / (1 - start - end))) * 100);
  if (!hotspot) return "50% 50%";
  return `${along(hotspot.x, crop?.left, crop?.right)}% ${along(hotspot.y, crop?.top, crop?.bottom)}%`;
}
