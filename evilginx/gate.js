// Single-step follow gate: locks the page until the visitor follows @MAXdeg0 on X.
(() => {
  const UNLOCK_KEY = "maxdeg0_evilginx_unlocked_v1";
  const modal = document.getElementById("fg");
  const closeBtn = document.getElementById("fg-close");
  const step = document.getElementById("fg-x");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let unlocked = false;
  let followed = false;
  let closeTimer = null;

  try { unlocked = localStorage.getItem(UNLOCK_KEY) === "1"; } catch {}

  function openModal() {
    if (unlocked || modal.open) return;
    modal.classList.remove("closing");
    modal.showModal();
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal.open) return;
    const finish = () => {
      modal.close();
      modal.classList.remove("closing");
      document.body.style.overflow = "";
    };
    clearTimeout(closeTimer);
    if (reduced.matches) finish();
    else { modal.classList.add("closing"); closeTimer = setTimeout(finish, 130); }
  }

  // Lock on load.
  if (!unlocked) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", openModal);
    } else { openModal(); }
  }

  // Intercept any interaction while locked.
  function intercept(e) {
    if (unlocked) return;
    if (!(e.target instanceof Element) || modal.contains(e.target)) return;
    if (e.type === "auxclick" && e.button !== 1) return;
    const t = e.target.closest("a[href], button, summary, [role=button]");
    if (!t) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    openModal();
  }
  document.addEventListener("click", intercept, true);
  document.addEventListener("auxclick", intercept, true);

  // Follow step: open X, mark followed; unlock when they come back.
  step.addEventListener("click", () => {
    followed = true;
    step.classList.add("done");
    step.querySelector(".go").textContent = "Done ✓";
    // Let the X tab open (default link behavior), then unlock shortly after.
    setTimeout(() => {
      unlocked = true;
      try { localStorage.setItem(UNLOCK_KEY, "1"); } catch {}
      closeModal();
    }, 900);
  });

  // Unlock automatically when they return to the tab after following.
  document.addEventListener("visibilitychange", () => {
    if (!unlocked && followed && document.visibilityState === "visible") {
      unlocked = true;
      try { localStorage.setItem(UNLOCK_KEY, "1"); } catch {}
      closeModal();
    }
  });

  closeBtn.addEventListener("click", () => { if (unlocked) closeModal(); else closeModal(); });
  modal.addEventListener("cancel", e => { e.preventDefault(); if (!unlocked) { /* stay locked */ closeModal(); } });

  // Sync across tabs.
  window.addEventListener("storage", e => {
    if (e.key === UNLOCK_KEY && e.newValue === "1") { unlocked = true; closeModal(); }
  });
})();
