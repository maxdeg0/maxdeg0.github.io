/* ==========================================================================
   DECOMPILE // MCP Interactive Workbench & Visualizations
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Subtle Background Hex-Grid + Control-Flow Nodes Canvas
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("bgCanvas");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouse = { x: -999, y: -999 };
    const nodes = [];
    const HEX_BYTES = ["48", "89", "5C", "24", "08", "E8", "90", "CC", "0F", "84", "33", "C0", "FF", "15", "C3", "55"];

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes.length = 0;
      const count = Math.min(28, Math.max(12, Math.floor((w * h) / 48000)));
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          label: "0x" + (0x1400 + i * 0x18).toString(16).toUpperCase(),
          byte: HEX_BYTES[i % HEX_BYTES.length]
        });
      }
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    let last = 0;
    function draw(ts) {
      requestAnimationFrame(draw);
      if (ts - last < 33) return; // ~30fps cap for light CPU
      last = ts;
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural grid
      ctx.strokeStyle = "rgba(255,255,255,0.025)";
      ctx.lineWidth = 1;
      const step = 64;
      ctx.beginPath();
      for (let x = 0; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 0; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      // CFG nodes + edges
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x, dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 180) {
            const alpha = (1 - dist / 180) * 0.12;
            ctx.strokeStyle = `rgba(245, 158, 11, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        const near = md < 160;
        ctx.fillStyle = near ? "rgba(251, 191, 36, 0.75)" : "rgba(148, 163, 184, 0.25)";
        ctx.fillRect(n.x - 2, n.y - 2, 4, 4);

        ctx.font = "10px 'JetBrains Mono', monospace";
        ctx.fillStyle = near ? "rgba(56, 189, 248, 0.65)" : "rgba(100, 116, 139, 0.22)";
        ctx.fillText(near ? n.label : n.byte, n.x + 7, n.y + 3);
      }
    }
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     2. Hero Interactive Decompilation Workbench (ASM -> C Pseudocode)
     ------------------------------------------------------------------------ */
  const SAMPLES = [
    {
      title: "0x1400010A0 // verify_module_crc (x86-64 PE+)",
      backend: "IDA Pro · online",
      trace: "<b>smart_decompile</b>(0x1400010A0) → IDA Pro [0.18s]",
      asm: [
        { addr: "1400010A0", hex: "48 89 5C 24 08", op: "mov", args: "[rsp+8], rbx" },
        { addr: "1400010A5", hex: "57", op: "push", args: "rdi" },
        { addr: "1400010A6", hex: "48 8B F9", op: "mov", args: "rdi, rcx" },
        { addr: "1400010A9", hex: "33 DB", op: "xor", args: "ebx, ebx" },
        { addr: "1400010AB", hex: "8B C2", op: "mov", args: "eax, edx" },
        { addr: "1400010AD", hex: "E8 4E 03 00 00", op: "call", args: "crc32_chunk" },
        { addr: "1400010B2", hex: "3B 47 14", op: "cmp", args: "eax, [rdi+0x14]" },
        { addr: "1400010B5", hex: "0F 94 C0", op: "sete", args: "al" },
        { addr: "1400010B8", hex: "5F", op: "pop", args: "rdi" },
        { addr: "1400010B9", hex: "C3", op: "ret", args: "" }
      ],
      c: [
        "<span class='tok-cmt'>// Recovered by smart_decompile</span>",
        "<span class='tok-kw'>bool</span> <span class='tok-fn'>verify_module_crc</span>(<span class='tok-type'>ModuleHdr</span> *hdr, <span class='tok-type'>u32</span> len) {",
        "  <span class='tok-kw'>if</span> (!hdr || len == <span class='tok-imm'>0</span>) <span class='tok-kw'>return</span> <span class='tok-kw'>false</span>;",
        "  <span class='tok-type'>u32</span> digest = <span class='tok-fn'>crc32_chunk</span>(hdr-&gt;base, len);",
        "  <span class='tok-cmt'>// Field +0x14 matches PE Rich/CRC</span>",
        "  <span class='tok-kw'>return</span> digest == hdr-&gt;expected_crc;",
        "}",
        "",
        "<span class='tok-cmt'>// Confidence: 0.96 · 0 unresolved thunks</span>"
      ]
    },
    {
      title: "0x004022C0 // unpack_xor_section (UPX/Custom)",
      backend: "Ghidra · fallback #2",
      trace: "<b>entropy_scan</b>(H=7.91) → <b>smart_decompile</b> → Ghidra [0.34s]",
      asm: [
        { addr: "004022C0", hex: "4D 85 C0", op: "test", args: "r8, r8" },
        { addr: "004022C3", hex: "74 14", op: "jz", args: "0x4022D9" },
        { addr: "004022C5", hex: "31 C0", op: "xor", args: "eax, eax" },
        { addr: "004022C7", hex: "8A 14 01", op: "mov", args: "dl, [rcx+rax]" },
        { addr: "004022CA", hex: "80 F2 5A", op: "xor", args: "dl, 0x5A" },
        { addr: "004022CD", hex: "C0 C2 03", op: "rol", args: "dl, 3" },
        { addr: "004022D0", hex: "88 14 01", op: "mov", args: "[rcx+rax], dl" },
        { addr: "004022D3", hex: "48 FF C0", op: "inc", args: "rax" },
        { addr: "004022D6", hex: "49 39 C0", op: "cmp", args: "r8, rax" },
        { addr: "004022D9", hex: "75 EC", op: "jnz", args: "0x4022C7" }
      ],
      c: [
        "<span class='tok-cmt'>// High entropy section .vmp0 (7.91 bits/B)</span>",
        "<span class='tok-kw'>void</span> <span class='tok-fn'>unpack_xor_section</span>(<span class='tok-type'>u8</span> *buf, <span class='tok-type'>size_t</span> n) {",
        "  <span class='tok-kw'>for</span> (<span class='tok-type'>size_t</span> i = <span class='tok-imm'>0</span>; i &lt; n; i++) {",
        "    <span class='tok-type'>u8</span> b = buf[i] ^ <span class='tok-imm'>0x5A</span>;",
        "    buf[i] = <span class='tok-fn'>rotl8</span>(b, <span class='tok-imm'>3</span>);",
        "  }",
        "}",
        "",
        "<span class='tok-cmt'>// Crypto ID: custom XOR-ROL8 · OEP @ 0x405100</span>"
      ]
    },
    {
      title: "0x1804A1120 // Player::GetHealth (Unity IL2CPP)",
      backend: "Binary Ninja · online",
      trace: "<b>il2cpp_metadata_parse</b> + <b>signature_make</b> → unique AoB [0.21s]",
      asm: [
        { addr: "1804A1120", hex: "48 8B 81 B8 00", op: "mov", args: "rax, [rcx+0xB8]" },
        { addr: "1804A1127", hex: "48 85 C0", op: "test", args: "rax, rax" },
        { addr: "1804A112A", hex: "74 0A", op: "jz", args: "0x1804A1136" },
        { addr: "1804A112C", hex: "F3 0F 10 40 2C", op: "movss", args: "xmm0, [rax+0x2C]" },
        { addr: "1804A1131", hex: "F3 0F 5C 40 30", op: "subss", args: "xmm0, [rax+0x30]" },
        { addr: "1804A1136", hex: "0F 57 C0", op: "xorps", args: "xmm0, xmm0" },
        { addr: "1804A1139", hex: "C3", op: "ret", args: "" }
      ],
      c: [
        "<span class='tok-cmt'>// IL2CPP class: Game.PlayerStats</span>",
        "<span class='tok-kw'>float</span> <span class='tok-fn'>Player__GetHealth</span>(<span class='tok-type'>Player</span> *self) {",
        "  <span class='tok-type'>Stats</span> *st = self-&gt;stats; <span class='tok-cmt'>// +0xB8</span>",
        "  <span class='tok-kw'>if</span> (!st) <span class='tok-kw'>return</span> <span class='tok-imm'>0.0f</span>;",
        "  <span class='tok-kw'>return</span> st-&gt;max_hp - st-&gt;dmg_taken;",
        "}",
        "",
        "<span class='tok-cmt'>// AoB: 48 8B 81 B8 00 ?? ?? 48 85 C0 (1 match)</span>"
      ]
    }
  ];

  const asmEl = document.getElementById("asmLines");
  const cEl = document.getElementById("cLines");
  const wbTitle = document.getElementById("wbTitle");
  const wbBackend = document.getElementById("wbBackend");
  const wbTrace = document.getElementById("wbTrace");
  const wbProgress = document.getElementById("wbProgress");
  const cBadge = document.getElementById("cBadge");
  const wbTabs = document.querySelectorAll(".wb-tab");
  const wbReplayBtn = document.getElementById("wbReplayBtn");

  let currentSample = 0;
  let sweepTimer = null;

  function renderSample(idx) {
    currentSample = idx;
    const s = SAMPLES[idx];
    wbTitle.textContent = s.title;
    wbBackend.textContent = s.backend;
    wbTrace.innerHTML = s.trace;

    wbTabs.forEach((t, i) => {
      t.classList.toggle("active", i === idx);
      t.setAttribute("aria-selected", i === idx ? "true" : "false");
    });

    asmEl.innerHTML = s.asm.map((l, i) =>
      `<div class="code-line" data-asm="${i}"><span class="tok-addr">${l.addr}</span><span class="tok-op">${l.op.padEnd(5, " ")}</span><span class="tok-reg">${l.args}</span></div>`
    ).join("");

    cEl.innerHTML = s.c.map((line, i) =>
      `<div class="code-line c-line ${prefersReduced ? "" : "pending"}" data-c="${i}">${line || "&nbsp;"}</div>`
    ).join("");

    if (sweepTimer) clearInterval(sweepTimer);
    if (prefersReduced) {
      cBadge.textContent = "ready";
      wbProgress.style.width = "100%";
      return;
    }

    let step = 0;
    const total = Math.max(s.asm.length, s.c.length);
    cBadge.textContent = "decompiling…";
    wbProgress.style.width = "0%";

    sweepTimer = setInterval(() => {
      const asmRows = asmEl.querySelectorAll(".code-line");
      const cRows = cEl.querySelectorAll(".code-line");
      asmRows.forEach((r, i) => r.classList.toggle("active-scan", i === step));
      cRows.forEach((r, i) => {
        if (i <= step) r.classList.remove("pending");
        r.classList.toggle("active-out", i === step);
      });
      wbProgress.style.width = Math.min(100, Math.round(((step + 1) / total) * 100)) + "%";
      step++;
      if (step >= total) {
        clearInterval(sweepTimer);
        asmRows.forEach(r => r.classList.remove("active-scan"));
        cRows.forEach(r => { r.classList.remove("pending", "active-out"); });
        cBadge.textContent = "verified ✓";
      }
    }, 170);
  }

  wbTabs.forEach((btn) => {
    btn.addEventListener("click", () => renderSample(Number(btn.dataset.sample)));
  });
  wbReplayBtn?.addEventListener("click", () => renderSample(currentSample));
  renderSample(0);

  /* ------------------------------------------------------------------------
     3. Reveal Animations & Animated Telemetry Counters
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        entry.target.querySelectorAll(".count").forEach(animateCounter);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  reveals.forEach((el) => io.observe(el));

  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const target = Number(el.dataset.target);
    if (prefersReduced) {
      el.textContent = target.toLocaleString();
      return;
    }
    const dur = 1100;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     4. Interactive Backends & Native Parsers Matrix
     ------------------------------------------------------------------------ */
  const TOOLS = [
    // Decompilers
    { name: "Ghidra", cat: "decompiler", desc: "GhydraMCP, Superghidra (pyghidra-mcp), Ghidrathon & headless scripts" },
    { name: "IDA Pro", cat: "decompiler", desc: "ida-pro-mcp, Hex-Rays decompiler & headless idat64 IDAPython" },
    { name: "Binary Ninja", cat: "decompiler", desc: "Binary Ninja MCP + Binja-Ghidra sync bridge" },
    { name: "radare2", cat: "decompiler", desc: "radare2 MCP & r2pipe automation bundled in ~/.decompile/tools" },
    { name: "Hopper", cat: "decompiler", desc: "Hopper MCP for macOS / iOS Mach-O & arm64e binaries" },
    { name: "JADX", cat: "decompiler", desc: "Android DEX / APK Java decompilation via JADX MCP" },
    { name: "dnSpyEx & dotPeek", cat: "decompiler", desc: ".NET assembly decompilation and symbol inspection" },
    { name: "BinDiff & Diaphora", cat: "decompiler", desc: "Binary diffing across game patches and firmware updates" },

    // Debuggers
    { name: "x64dbg", cat: "debugger", desc: "x64dbg MCP Server — breakpoints, state, registers & memory" },
    { name: "WinDbg", cat: "debugger", desc: "Kernel & user-mode Windows debugging via WinDbg MCP" },
    { name: "GDB (pwndbg / GEF)", cat: "debugger", desc: "Linux ELF debugging and exploit-dev workflows" },
    { name: "LLDB", cat: "debugger", desc: "macOS / iOS / Linux native debugging via LLDB MCP" },
    { name: "QEMU Trace & ret-sync", cat: "debugger", desc: "Execution trace capture and live debugger-disassembler sync" },

    // Dynamic & Memory
    { name: "Cheat Engine", cat: "dynamic", desc: "Live AoB memory scanning and process inspection bridge" },
    { name: "Frida", cat: "dynamic", desc: "Dynamic JS instrumentation, hooking & runtime tracing (frida_eval)" },
    { name: "Volatility3", cat: "dynamic", desc: "Memory forensics for RAM dumps and incident response" },
    { name: "YARA", cat: "dynamic", desc: "Pattern-based malware & signature rule scanning" },
    { name: "angr & Unicorn", cat: "dynamic", desc: "Symbolic execution, constraint solving & CPU emulation" },
    { name: "Qiling & unidbg", cat: "dynamic", desc: "Cross-platform OS & Android native library emulation" },
    { name: "PCILeech / Memflow", cat: "dynamic", desc: "DMA / hardware memory analysis and MemProcFS" },
    { name: "Wireshark / mitmproxy / Burp", cat: "dynamic", desc: "Network packet capture, TLS inspection & HTTP proxying" },
    { name: "ReClass.NET & Scylla", cat: "dynamic", desc: "Live C++ struct recovery & PE import reconstruction" },

    // Native Zero-Dep Parsers
    { name: "PE / PE+ & Rich Header", cat: "parser", desc: "Sections, entropy, imports/exports, Authenticode, PDB70/RSDS" },
    { name: "ELF (32/64) & Mach-O", cat: "parser", desc: "Thin + fat arm64e Mach-O, ELF segments, DT_NEEDED, notes" },
    { name: "Android DEX & WASM", cat: "parser", desc: "DEX class tables, APK/ZIP inspection, WebAssembly sections" },
    { name: "Unity IL2CPP & AssetBundle", cat: "parser", desc: "global-metadata.dat headers, UnityFS/Web/Raw bundles" },
    { name: "UE4 / UE5 .pak", cat: "parser", desc: "Unreal Engine pak footer (0x5A6F12E1), index & SHA-1" },
    { name: "Minidump (.dmp)", cat: "parser", desc: "Windows crash streams, modules, threads & exception records" },
    { name: "GGUF · ASAR · BEAM · Go", cat: "parser", desc: "AI model weights, Electron ASAR, Erlang BEAM, Go buildinfo" },
    { name: "Console Binaries", cat: "parser", desc: "Switch NSO/NCA, Xbox 360 XEX, PS4/PS5 FSELF identification" },
    { name: "AoB · Entropy · Crypto ID", cat: "parser", desc: "IDA-style byte sigs, sliding Shannon H, AES/SHA/ChaCha constants" }
  ];

  const matrixEl = document.getElementById("toolsMatrix");
  const filterBtns = document.querySelectorAll(".filter-pill");
  const searchInput = document.getElementById("toolSearch");

  const BADGE_LABEL = {
    decompiler: "Decompiler",
    debugger: "Debugger",
    dynamic: "Dynamic / Mem",
    parser: "Native Parser"
  };

  function renderMatrix() {
    matrixEl.innerHTML = TOOLS.map((t) => `
      <div class="tool-tile" data-cat="${t.cat}" data-search="${(t.name + " " + t.desc).toLowerCase()}">
        <div class="tool-top">
          <span class="tool-name">${t.name}</span>
          <span class="tool-badge badge-${t.cat}">${BADGE_LABEL[t.cat]}</span>
        </div>
        <div class="tool-desc">${t.desc}</div>
      </div>
    `).join("");
  }

  let activeCat = "all";
  function applyFilter() {
    const q = (searchInput.value || "").trim().toLowerCase();
    matrixEl.querySelectorAll(".tool-tile").forEach((tile) => {
      const catMatch = activeCat === "all" || tile.dataset.cat === activeCat;
      const qMatch = !q || tile.dataset.search.includes(q);
      tile.classList.toggle("hidden", !(catMatch && qMatch));
    });
  }

  renderMatrix();
  filterBtns.forEach((b) => {
    b.addEventListener("click", () => {
      activeCat = b.dataset.filter;
      filterBtns.forEach((x) => x.classList.toggle("active", x === b));
      applyFilter();
    });
  });
  searchInput?.addEventListener("input", applyFilter);

  /* ------------------------------------------------------------------------
     5. Interactive smart_decompile Fallback & Consensus Diagram
     ------------------------------------------------------------------------ */
  const hubModeBtns = document.querySelectorAll(".hub-btn");
  const fbBtns = Array.from(document.querySelectorAll(".fb-backend"));
  const hubLog = document.getElementById("hubLog");
  const routerTool = document.getElementById("routerTool");
  const routerSub = document.getElementById("routerSub");
  const hubHint = document.getElementById("hubHint");

  let hubMode = "fallback";
  const onlineState = { ida: true, ghidra: true, binja: true, r2: true };
  const NAMES = { ida: "IDA Pro", ghidra: "Ghidra", binja: "Binary Ninja", r2: "radare2" };

  function updateHubUI() {
    if (hubMode === "fallback") {
      routerTool.textContent = "smart_decompile()";
      routerSub.textContent = "MCP Hub · priority router";
      hubHint.textContent = "Click any backend on the right to toggle Online / Offline";

      let picked = null;
      const alts = [];
      fbBtns.forEach((btn) => {
        const key = btn.dataset.backend;
        const isOn = onlineState[key];
        const stateEl = btn.querySelector(".fb-state");
        btn.classList.remove("selected", "offline");
        stateEl.classList.remove("state-active", "state-standby", "state-offline");

        if (!isOn) {
          btn.classList.add("offline");
          stateEl.classList.add("state-offline");
          stateEl.textContent = "OFFLINE";
        } else if (!picked) {
          picked = key;
          btn.classList.add("selected");
          stateEl.classList.add("state-active");
          stateEl.textContent = "ACTIVE";
        } else {
          alts.push(NAMES[key]);
          stateEl.classList.add("state-standby");
          stateEl.textContent = "STANDBY";
        }
      });

      if (picked) {
        hubLog.innerHTML = `<span>Route: <code>${NAMES[picked]}</code> selected (first live decompiler). ${alts.length ? "Alternatives ready: " + alts.join(", ") + "." : "No remaining fallbacks."}</span><span style="color:var(--ink-3)">0x401000 · 180ms</span>`;
      } else {
        hubLog.innerHTML = `<span>Route: <code style="color:var(--crimson)">No external decompiler online</code> — falling back to 230+ native TypeScript static analysis tools.</span><span style="color:var(--ink-3)">native mode</span>`;
      }
    } else {
      routerTool.textContent = "hub_consensus_call()";
      routerSub.textContent = "MCP Hub · parallel fan-out";
      hubHint.textContent = "Fans out to every online backend simultaneously for adversarial diffing";

      const live = [];
      fbBtns.forEach((btn) => {
        const key = btn.dataset.backend;
        const isOn = onlineState[key];
        const stateEl = btn.querySelector(".fb-state");
        btn.classList.remove("selected", "offline");
        stateEl.classList.remove("state-active", "state-standby", "state-offline");
        if (isOn) {
          live.push(NAMES[key]);
          btn.classList.add("selected");
          stateEl.classList.add("state-active");
          stateEl.textContent = "FAN-OUT ✓";
        } else {
          btn.classList.add("offline");
          stateEl.classList.add("state-offline");
          stateEl.textContent = "SKIPPED";
        }
      });

      hubLog.innerHTML = `<span>Consensus: Queried <code>${live.length} backend(s)</code> (${live.join(" + ") || "none"}) in parallel — returning separate blocks so your agent can spot disagreements.</span><span style="color:var(--ink-3)">matcher=decompile</span>`;
    }
  }

  fbBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.backend;
      onlineState[k] = !onlineState[k];
      updateHubUI();
    });
  });

  hubModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      hubMode = btn.dataset.hubmode;
      hubModeBtns.forEach((b) => b.classList.toggle("active", b === btn));
      updateHubUI();
    });
  });
  updateHubUI();

  /* ------------------------------------------------------------------------
     6. Agent Mesh Animated Highlight Loop
     ------------------------------------------------------------------------ */
  const meshEvents = document.querySelectorAll(".mesh-event");
  const meshAgents = document.querySelectorAll(".mesh-agent");
  if (meshEvents.length && !prefersReduced) {
    let mIdx = 0;
    setInterval(() => {
      mIdx = (mIdx + 1) % meshEvents.length;
      const actor = meshEvents[mIdx].dataset.actor;
      meshEvents.forEach((ev, i) => ev.classList.toggle("highlight", i === mIdx));
      meshAgents.forEach((ag) => ag.classList.toggle("speaking", ag.dataset.agent === actor));
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     7. Tabbed Install & Client Setup + One-Click Copy
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-tabgroup]").forEach((group) => {
    const tabs = group.querySelectorAll(".itab");
    const panes = group.querySelectorAll(".install-pane");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panes.forEach((p) => p.classList.toggle("active", p.dataset.pane === target));
      });
    });
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "Copied ✓";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("copied");
        }, 1800);
      } catch {
        btn.textContent = "Select & Copy";
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Live GitHub Star Count Refresh (graceful fallback to 677)
     ------------------------------------------------------------------------ */
  fetch("https://api.github.com/repos/1llu50ry/Decompile", { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && typeof data.stargazers_count === "number") {
        const formatted = data.stargazers_count.toLocaleString();
        const a = document.getElementById("liveStars");
        const b = document.getElementById("footerStars");
        if (a) a.textContent = formatted;
        if (b) b.textContent = formatted;
      }
    })
    .catch(() => {});
})();
