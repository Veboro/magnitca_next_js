// Single source of truth for turning a Kp value into a NOAA G-level.
// Official NOAA space weather scale: G1 = Kp 5, G2 = Kp 6, G3 = Kp 7, G4 = Kp 8, G5 = Kp 9.
// Kp 4 (incl. 5- = 4.67) is "unsettled/active" but not a storm.
// supabase/functions/telegram-forecast uses the same rule (kpToDisplayG) — keep them identical.
export function gScaleFromKp(kp: number) {
  if (!Number.isFinite(kp) || kp < 5) return 0;
  return Math.min(5, Math.floor(kp + 1e-6) - 4);
}
