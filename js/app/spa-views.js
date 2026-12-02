/* ==========================================================================
   FINMASTER SPA VIEW LOADER (Synchronous Zero-Fetch Client-Side Mounting)
   Mounts all modular UI views from js/views/* into the single index.html shell
   ========================================================================== */
function mountSpaViews() {
  const slots = Array.from(document.querySelectorAll("[data-spa-view]"));
  if (!slots.length) return true;

  const registry = window.FinMasterViews || {};
  let allMounted = true;

  for (const slot of slots) {
    const viewName = slot.getAttribute("data-spa-view");
    const renderer = viewName ? registry[viewName] : null;
    if (typeof renderer !== "function" || !slot.parentNode) {
      console.error("[FinMaster SPA] Missing view module:", viewName);
      allMounted = false;
      continue;
    }
    try {
      const html = renderer();
      slot.insertAdjacentHTML("beforebegin", html);
      slot.remove();
    } catch (err) {
      console.error("[FinMaster SPA] Failed to mount view:", viewName, err);
      allMounted = false;
    }
  }

  document.documentElement.setAttribute("data-spa-views-mounted", "true");
  document.documentElement.setAttribute("data-partials-loaded", "true");
  return allMounted;
}

window.mountSpaViews = mountSpaViews;
window.loadAppPartials = mountSpaViews;
