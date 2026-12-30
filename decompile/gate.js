// Adapted from the HexBrain follow gate. All four steps are required.
(() => {
  const UNLOCK_KEY = "maxdeg0_decompile_unlocked_v1";
  const STEPS_KEY = "maxdeg0_decompile_steps_v1";
  const REQUIRED = ["x", "x2", "yt", "tg"];
  const modal = document.getElementById("fg-modal");
  const closeBtn = document.getElementById("fg-close");
  const countEl = document.getElementById("fg-count");
  const steps = [...modal.querySelectorAll("[data-fg-step]")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let unlocked = false;
  let done = new Set();
  let pending = null;
  let previousFocus = null;
  let closeTimer = null;

  try {
    unlocked = localStorage.getItem(UNLOCK_KEY) === "1";
    const saved = JSON.parse(localStorage.getItem(STEPS_KEY) || "[]");
    if (Array.isArray(saved)) done = new Set(saved.filter(k => REQUIRED.includes(k)));
  } catch {}

  function render() {
    countEl.textContent = done.size + " / 4 completed";
    [...modal.querySelectorAll(".fg-bars i")].forEach((bar, i) => {
      bar.classList.toggle("done", i < done.size);
    });
    steps.forEach(step => {
      const yes = done.has(step.dataset.fgStep);
      step.classList.toggle("done", yes);
      const act = step.querySelector(".fg-act");
      if (!act.dataset.original) act.dataset.original = act.textContent;
      act.textContent = yes ? "Done" : act.dataset.original;
    });
  }

  function open(target) {
    pending = target;
    previousFocus = document.activeElement;
    clearTimeout(closeTimer);
    modal.classList.remove("closing");
    render();
    if (!modal.open) modal.showModal();
    document.body.style.overflow = "hidden";
  }

  function close(resume = false) {
    if (!modal.open) return;
    const action = resume ? pending : null;
    pending = null;
    const finish = () => {
      modal.close();
      modal.classList.remove("closing");
      document.body.style.overflow = "";
      if (previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll:true});
      if (action) {
        if (action.matches("a[href]")) {
          if (action.target === "_blank") window.open(action.href, "_blank", "noopener,noreferrer");
          else if (action.origin === location.origin && action.pathname === location.pathname && action.hash) {
            action.click();
          } else {
            window.location.href = action.href;
          }
        } else {
          action.click();
        }
      }
    };
    clearTimeout(closeTimer);
    if (reduced.matches) finish();
    else {
      modal.classList.add("closing");
      closeTimer = setTimeout(finish, 120);
    }
  }

  function intercept(e) {
    if (unlocked) return;
    if (!(e.target instanceof Element) || modal.contains(e.target)) return;
    if (e.type === "auxclick" && e.button !== 1) return;
    const target = e.target.closest("a[href], button, summary, [role=button]");
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    open(target);
  }
  document.addEventListener("click", intercept, true);
  document.addEventListener("auxclick", intercept, true);

  steps.forEach(step => {
    step.addEventListener("click", () => {
      done.add(step.dataset.fgStep);
      try { localStorage.setItem(STEPS_KEY, JSON.stringify([...done])); } catch {}
      render();
      if (REQUIRED.every(k => done.has(k))) {
        unlocked = true;
        try { localStorage.setItem(UNLOCK_KEY, "1"); } catch {}
        // Leave the original external destination for the visitor to choose
        // after the final social link opens, avoiding a blocked popup.
        const action = pending;
        if (action && action.matches("a[href]") && action.origin !== location.origin) {
          pending = null;
          close(false);
          return;
        }
        close(true);
      }
    });
  });

  closeBtn.addEventListener("click", () => close(false));
  modal.addEventListener("cancel", e => {
    e.preventDefault();
    close(false);
  });
  modal.addEventListener("click", e => {
    if (e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(false);
  });
  window.addEventListener("storage", e => {
    if (e.key === UNLOCK_KEY && e.newValue === "1") {
      unlocked = true;
      if (modal.open) close(false);
    }
  });
  render();
})();
