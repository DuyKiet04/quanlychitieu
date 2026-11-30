/* ==========================================================================
   PARTIAL HTML VIEW LOADER (Parallel Async Partial Mounting)
   ========================================================================== */
async function loadAppPartials() {
  const slots = Array.from(document.querySelectorAll("[data-partial]"));
  if (!slots.length) return true;

  const entries = await Promise.all(
    slots.map(async (slot) => {
      const url = slot.getAttribute("data-partial");
      try {
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} loading partial ${url}`);
        }
        return { slot, html: await res.text(), url, ok: true };
      } catch (err) {
        console.error("[FinMaster Partials] Lỗi tải partial:", url, err);
        return { slot, html: "", url, ok: false };
      }
    }),
  );

  for (const entry of entries) {
    if (!entry.ok || !entry.slot.parentNode) continue;
    entry.slot.insertAdjacentHTML("beforebegin", entry.html);
    entry.slot.remove();
  }

  document.documentElement.setAttribute("data-partials-loaded", "true");
  return entries.every((e) => e.ok);
}

window.loadAppPartials = loadAppPartials;
