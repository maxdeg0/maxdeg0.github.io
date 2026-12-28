(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Scroll progress bar */
  const bar = $('#scroll-progress');
  if (bar) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / Math.max(h.scrollHeight - h.clientHeight, 1)) * 100;
      bar.style.width = pct.toFixed(2) + '%';
    }, { passive: true });
  }

  /* 2. Subtle geometric Hero Canvas (exact Sapper style — zero text labels over copy) */
  const canvas = $('#hero-canvas');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nodes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00028,
      vy: (Math.random() - 0.5) * 0.00028,
      r: i % 4 === 0 ? 2.6 : 1.7
    }));
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(21,20,15,0.06)';
      ctx.lineWidth = 1;
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > 1) n.vx *= -1;
        if (n.y < 0 || n.y > 1) n.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i], ax = a.x * W, ay = a.y * H;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], bx = b.x * W, by = b.y * H;
          const d = Math.hypot(ax - bx, ay - by);
          if (d < 165) {
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          }
        }
        ctx.fillStyle = i % 4 === 0 ? 'rgba(184,50,31,0.52)' : 'rgba(21,20,15,0.24)';
        ctx.beginPath(); ctx.arc(ax, ay, a.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* 3. Scroll-triggered reveals, counters & animated bars */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      $$('[data-count]', entry.target).forEach(el => {
        if (el.dataset.done) return;
        el.dataset.done = '1';
        const target = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.dec || '0', 10);
        const suffix = el.dataset.suffix || '';
        const fmt = (v) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString()) + suffix;
        if (reduce) { el.textContent = fmt(target); return; }
        const start = performance.now(), dur = 1050;
        function tick(now) {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt(target * eased);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      $$('.bar-fill[data-width]', entry.target).forEach(el => {
        el.style.width = el.dataset.width + '%';
      });
      io.unobserve(entry.target);
    });
  }, { threshold: 0.08 });
  $$('.reveal').forEach(el => io.observe(el));

  /* 4. Interactive 3-Pane Agent & Index Simulator */
  const SCENARIOS = {
    iot: {
      phases: ['Prompt', 'Index Search', 'Health Rank', 'Vendor Clone'],
      meta: 'Query: "tuya local" · 3,120 Devices/IoT repos indexed · stdlib Python CLI',
      steps: [
        { phase: 0, pane: 'cmd', cls: 'c-cmd', text: '$ Task: Control Tuya Wi-Fi smart plug over LAN without vendor cloud' },
        { phase: 0, pane: 'cmd', cls: 'c-dim', text: '[skill] Triggering find-reverse-engineered before custom packet capture' },
        { phase: 1, pane: 'leg', cls: 'c-info', text: '$ python3 re_index.py search tuya local' },
        { phase: 1, pane: 'leg', cls: 'c-ok', text: '1. make-all/tuya-local   [ACTIVE | MIT]  Devices, IoT & Hardware' },
        { phase: 1, pane: 'leg', cls: 'c-ok', text: '2. jasonacox/tinytuya    [ACTIVE | MIT]  Devices, IoT & Hardware' },
        { phase: 2, pane: 'wd', cls: 'c-warn', text: '[refresh.yml] Verified commit <12m, canonical URL & MIT license' },
        { phase: 2, pane: 'leg', cls: 'c-info', text: '$ python3 re_index.py info make-all/tuya-local' },
        { phase: 3, pane: 'cmd', cls: 'c-ok', text: '$ python3 re_index.py clone make-all/tuya-local  -> ./vendor/tuya-local' },
        { phase: 3, pane: 'cmd', cls: 'c-ok', text: '[done] Integrated local LAN protocol in 14s — zero reverse engineering wasted' }
      ]
    },
    mcp: {
      phases: ['Register MCP', 'Tool Call', 'Rank 17,597', 'Return Spec'],
      meta: 'Transport: stdio via uvx · Server: reverse-engineered-mcp · Claude Code / Cursor',
      steps: [
        { phase: 0, pane: 'cmd', cls: 'c-cmd', text: '$ claude mcp add reverse-engineered -- uvx --from "git+https://github.com/alexgaoth/awesome-reverse-engineered#subdirectory=mcp" reverse-engineered-mcp' },
        { phase: 0, pane: 'cmd', cls: 'c-ok', text: '[ok] MCP server registered (search_projects, get_project_info, list_categories)' },
        { phase: 1, pane: 'leg', cls: 'c-info', text: 'RPC -> search_projects({ query: "claude code harness", category: "AI Tools" })' },
        { phase: 2, pane: 'leg', cls: 'c-ok', text: '1. ultraworkers/claw-code  194,042 ★  [ACTIVE | Rust]' },
        { phase: 2, pane: 'leg', cls: 'c-ok', text: '2. morluto/rea             512,268 ★  [ACTIVE | TypeScript]' },
        { phase: 2, pane: 'wd', cls: 'c-warn', text: '[scope] Exploits, jailbreaks & credential tools excluded (202 dropped)' },
        { phase: 3, pane: 'cmd', cls: 'c-ok', text: '[agent] Loaded README & architecture summary directly into context' }
      ]
    },
    revive: {
      phases: ['Killed Device', 'Lookup 128', 'Match Revival', 'Restore Local'],
      meta: 'Resurrected catalog: 128 vendor-killed products kept alive by open-source RE',
      steps: [
        { phase: 0, pane: 'cmd', cls: 'c-cmd', text: '$ Query: Vendor shut down cloud for Spotify Car Thing & Nest 2nd Gen' },
        { phase: 1, pane: 'leg', cls: 'c-info', text: '$ python3 re_index.py search "Car Thing" "Nest Thermostat"' },
        { phase: 2, pane: 'leg', cls: 'c-ok', text: 'Spotify Car Thing (2024)  -> ItsRiprod/DeskThing [ACTIVE]' },
        { phase: 2, pane: 'leg', cls: 'c-ok', text: 'Google Nest 1st/2nd (2025) -> codykociemba/NoLongerEvil-Thermostat [ACTIVE]' },
        { phase: 2, pane: 'wd', cls: 'c-warn', text: '[refresh.yml] 128 resurrected entries verified live on GitHub' },
        { phase: 3, pane: 'cmd', cls: 'c-ok', text: '[done] Hardware rescued from e-waste with maintained open-source firmware' }
      ]
    }
  };

  let curScen = 'iot', stepIdx = 0, playing = true, simTimer = null;
  const logEls = { cmd: $('#log-cmd'), leg: $('#log-leg'), wd: $('#log-wd') };
  const paneEls = { cmd: $('#pane-cmd'), leg: $('#pane-leg'), wd: $('#pane-wd') };

  function renderPhases(activePhase) {
    const phases = SCENARIOS[curScen].phases;
    $('#sim-phases').innerHTML = phases.map((p, i) =>
      '<span class="p-step' + (i === activePhase ? ' active' : (i < activePhase ? ' done' : '')) + '">' + (i + 1) + '. ' + p + '</span>'
    ).join('');
  }

  function clearSim() {
    stepIdx = 0;
    Object.values(logEls).forEach(el => { if (el) el.innerHTML = ''; });
    Object.values(paneEls).forEach(el => { if (el) el.classList.remove('active'); });
    $('#sim-meta').textContent = SCENARIOS[curScen].meta;
    renderPhases(0);
    $('#sim-clock').textContent = 'STEP 0 / ' + SCENARIOS[curScen].steps.length + ' · READY';
  }

  function advanceSim() {
    const steps = SCENARIOS[curScen].steps;
    if (stepIdx >= steps.length) {
      if (playing) { clearSim(); }
      else return;
    }
    const st = steps[stepIdx++];
    Object.values(paneEls).forEach(el => el.classList.remove('active'));
    if (paneEls[st.pane]) paneEls[st.pane].classList.add('active');
    const line = document.createElement('div');
    line.className = 'log-line ' + st.cls;
    line.textContent = st.text;
    logEls[st.pane].appendChild(line);
    logEls[st.pane].scrollTop = logEls[st.pane].scrollHeight;
    renderPhases(st.phase);
    const label = st.pane === 'cmd' ? 'AGENT' : (st.pane === 'leg' ? 'INDEX' : 'NIGHTLY');
    $('#sim-clock').textContent = 'STEP ' + stepIdx + ' / ' + steps.length + ' · ACTIVE: ' + label;
  }

  function startLoop() {
    clearInterval(simTimer);
    simTimer = setInterval(() => { if (playing) advanceSim(); }, 1350);
  }

  $$('.sim-scenarios .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.sim-scenarios .pill-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
      curScen = btn.dataset.scenario;
      clearSim();
      advanceSim();
    });
  });

  $('#sim-play').addEventListener('click', (e) => {
    playing = !playing;
    e.currentTarget.textContent = playing ? 'Pause' : 'Play';
  });
  $('#sim-step').addEventListener('click', () => { playing = false; $('#sim-play').textContent = 'Play'; advanceSim(); });
  $('#sim-reset').addEventListener('click', () => { clearSim(); advanceSim(); });
  clearSim();
  advanceSim();
  startLoop();

  /* 5. Interactive Pipeline Graph Explorer (SVG + 3-layer Drawer) */
  const GRAPH_NODES = [
    { id: 'n1', x: 105, y: 110, type: 'fact', badge: 'DISCOVERY · 3,420', label: 'Research Agents',
      title: 'Automated Discovery Sweeps',
      summary: '3,420 targeted searches across GitHub, Hacker News, Reddit, and the web, plus 351 existing awesome-lists and reverse-engineering collections imported.',
      evidence: "SOURCES.md\n  searches_run: 3,420\n  lists_imported: 351\n  targets: apps, APIs, IoT, cars, protocols, file formats",
      why: 'Surfaces real working repos that are never linked in official docs or search rankings.' },
    { id: 'n2', x: 295, y: 110, type: 'fact', badge: 'FILTER · 202 DROPPED', label: 'Scope Filter',
      title: 'Interoperability-Only Gate',
      summary: 'Drops exploits, jailbreaks, DRM/paywall removal, certificate-pinning bypasses, cheats, and credential tools. Keeps clients, drivers, parsers, and decompilations.',
      evidence: "scope_filter:\n  dropped_repos: 202\n  legal_basis: 17 U.S.C. §1201(f) / EU Software Dir. Art. 6",
      why: 'Keeps the index legally clean and safe for production interoperability & preservation work.' },
    { id: 'n3', x: 485, y: 110, type: 'fact', badge: 'VERIFY · GITHUB API', label: 'API Verification',
      title: 'Canonical GitHub API Check',
      summary: 'Every single candidate is verified against the GitHub API for existence, canonical URL, live star count, license SPDX ID, and last push date.',
      evidence: "github_api_check:\n  verified: 17,597\n  archived_kept: 1,267\n  removed_dead: 228 (data/removed.json)",
      why: 'Eliminates hallucinated repos, dead links, and 0-star forks.' },
    { id: 'n4', x: 380, y: 245, type: 'intent', badge: 'CORE · CC0 1.0', label: 'data/entries.json',
      title: 'Unified 17,597-Repo Dataset',
      summary: 'Single source of truth holding 17,597 repos with 12.8M combined stars across 20 categories and 5 health buckets, licensed CC0 1.0.',
      evidence: "data/entries.json\n  active: 9,899 | slowing: 2,399\n  dormant: 3,579 | archived: 1,267",
      why: 'Powers every downstream surface simultaneously with zero drift.' },
    { id: 'n5', x: 145, y: 345, type: 'intent', badge: 'CRON · NIGHTLY', label: 'Nightly Refresh',
      title: 'GitHub Actions Nightly Refresh',
      summary: 'Automated workflow (.github/workflows/refresh.yml) updates star counts, flags newly archived repos, and moves deleted/private repos to data/removed.json.',
      evidence: ".github/workflows/refresh.yml\n  status: nightly cron\n  pruned_to_date: 228 dead/private repos",
      why: 'Unofficial APIs break fast — nightly health telemetry keeps recommendations trustworthy.' },
    { id: 'n6', x: 635, y: 185, type: 'target', badge: 'SURFACE · WEB', label: 'Search Website',
      title: 'Static Web Search & Resurrected Page',
      summary: 'Filter all 17,597 projects by category, language, and health with shareable URLs, plus a dedicated Resurrected page tracking 128 revived products.',
      evidence: "https://alexgaoth.github.io/awesome-reverse-engineered/\nhttps://alexgaoth.github.io/awesome-reverse-engineered/resurrected/",
      why: 'Instant human browsing with zero backend latency.' },
    { id: 'n7', x: 635, y: 295, type: 'target', badge: 'SURFACE · AGENT', label: 'MCP & Agent Skill',
      title: 'MCP Server + Universal Skill + re_index.py',
      summary: 'Gives Claude Code, Cursor, Claude Desktop, and shell agents direct search, README inspection, and vendor shallow-clone commands.',
      evidence: "npx skills add alexgaoth/awesome-reverse-engineered\nclaude mcp add reverse-engineered -- uvx ...",
      why: 'Stops coding agents from reinventing protocols that already have 50k-star open-source clients.' }
  ];

  const GRAPH_EDGES = [
    ['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n5', 'n4'], ['n4', 'n6'], ['n4', 'n7']
  ];

  const svg = $('#fig-svg');
  let activeNode = GRAPH_NODES[3], activeLayer = 'title';

  function renderDrawer() {
    $('#d-badge').textContent = activeNode.badge;
    $('#d-title').textContent = activeNode.title;
    const text = activeLayer === 'title' ? activeNode.title + '\n\n' + activeNode.summary
      : activeLayer === 'summary' ? activeNode.summary
      : activeNode.evidence;
    $('#d-content').textContent = text;
    $('#d-why').innerHTML = '<strong>Why it matters:</strong> ' + activeNode.why;
    $$('.layer-tab').forEach(b => b.classList.toggle('active', b.dataset.layer === activeLayer));
  }

  function renderGraph() {
    const byId = Object.fromEntries(GRAPH_NODES.map(n => [n.id, n]));
    const color = (t) => t === 'intent' ? '#b8321f' : (t === 'target' ? '#2d7a47' : '#15140f');
    let out = '<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#7a7467"/></marker></defs>';
    GRAPH_EDGES.forEach(([a, b]) => {
      const na = byId[a], nb = byId[b];
      const dx = nb.x - na.x, dy = nb.y - na.y, len = Math.hypot(dx, dy) || 1;
      const x1 = na.x + (dx / len) * 58, y1 = na.y + (dy / len) * 24;
      const x2 = nb.x - (dx / len) * 62, y2 = nb.y - (dy / len) * 26;
      out += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#7a7467" stroke-width="1.4" marker-end="url(#arr)"/>';
    });
    GRAPH_NODES.forEach(n => {
      const sel = n.id === activeNode.id;
      const c = color(n.type);
      out += '<g class="gnode" data-id="' + n.id + '" style="cursor:pointer">' +
        '<rect x="' + (n.x - 74) + '" y="' + (n.y - 24) + '" width="148" height="48" rx="3" fill="' + (sel ? c : '#f2efe8') + '" stroke="' + c + '" stroke-width="' + (sel ? '2.2' : '1.4') + '"/>' +
        '<text x="' + n.x + '" y="' + (n.y + 4) + '" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11.5" font-weight="500" fill="' + (sel ? '#f2efe8' : '#15140f') + '">' + n.label + '</text>' +
        '</g>';
    });
    svg.innerHTML = out;
    $$('.gnode', svg).forEach(g => {
      g.addEventListener('click', () => {
        activeNode = byId[g.dataset.id];
        renderGraph();
        renderDrawer();
      });
    });
  }

  $$('.layer-tab').forEach(b => b.addEventListener('click', () => { activeLayer = b.dataset.layer; renderDrawer(); }));
  renderGraph();
  renderDrawer();

  /* 6. Interactive Flagship Repo Finder */
  const REPOS = [
    { name: 'morluto/rea', url: 'https://github.com/morluto/rea', stars: 512268, lang: 'TypeScript', cat: 'RE Tooling', hot: true, desc: 'Agentic tool to reverse engineer apps from behavior down to native binaries' },
    { name: 'yt-dlp/yt-dlp', url: 'https://github.com/yt-dlp/yt-dlp', stars: 218770, lang: 'Python', cat: 'Unofficial APIs', hot: true, desc: 'Feature-rich command-line audio/video downloader' },
    { name: 'ultraworkers/claw-code', url: 'https://github.com/ultraworkers/claw-code', stars: 194042, lang: 'Rust', cat: 'AI Tools & LLMs', hot: true, desc: 'Clean-room Rust/Python rewrite of the Claude Code agent harness' },
    { name: 'x1xhlol/system-prompts-and-models-of-ai-tools', url: 'https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools', stars: 145285, lang: 'Docs', cat: 'AI Tools & LLMs', hot: false, desc: 'Extracted system prompts and tool definitions for Cursor, Claude Code, Devin, Windsurf' },
    { name: 'ytdl-org/youtube-dl', url: 'https://github.com/ytdl-org/youtube-dl', stars: 141884, lang: 'Python', cat: 'Unofficial APIs', hot: false, desc: 'Command-line program to download videos from YouTube and other sites' },
    { name: 'NationalSecurityAgency/ghidra', url: 'https://github.com/NationalSecurityAgency/ghidra', stars: 104125, lang: 'Java', cat: 'RE Tooling', hot: true, desc: 'NSA software reverse engineering framework with decompiler' },
    { name: 'storytold/photocraft', url: 'https://github.com/storytold/photocraft', stars: 86253, lang: 'Rust', cat: 'Desktop & Auto', hot: true, desc: 'Clean-room Photoshop-style photo editor written in pure Rust' },
    { name: 'asgeirtj/system_prompts_leaks', url: 'https://github.com/asgeirtj/system_prompts_leaks', stars: 75411, lang: 'JavaScript', cat: 'AI Tools & LLMs', hot: true, desc: 'Archive of extracted system prompts from ChatGPT, Claude, Gemini, Grok' },
    { name: 'dani-garcia/vaultwarden', url: 'https://github.com/dani-garcia/vaultwarden', stars: 73382, lang: 'Rust', cat: 'Desktop & Auto', hot: true, desc: 'Unofficial Bitwarden-compatible server written in Rust' },
    { name: 'NanmiCoder/MediaCrawler', url: 'https://github.com/NanmiCoder/MediaCrawler', stars: 71727, lang: 'Python', cat: 'Unofficial APIs', hot: false, desc: 'Crawler for Xiaohongshu, Douyin, Kuaishou, Bilibili & Weibo (archived)' },
    { name: 'FFmpeg/FFmpeg', url: 'https://github.com/FFmpeg/FFmpeg', stars: 70732, lang: 'C', cat: 'Protocols & Formats', hot: true, desc: 'Multimedia framework with reverse-engineered proprietary codecs & containers' },
    { name: 'xtekky/gpt4free', url: 'https://github.com/xtekky/gpt4free', stars: 67271, lang: 'Python', cat: 'AI Tools & LLMs', hot: true, desc: 'Reverse-engineered third-party provider APIs for LLMs' },
    { name: 'commaai/openpilot', url: 'https://github.com/commaai/openpilot', stars: 66854, lang: 'Python', cat: 'Desktop & Auto', hot: true, desc: 'Open-source driver assistance system for 300+ car models' },
    { name: 'router-for-me/CLIProxyAPI', url: 'https://github.com/router-for-me/CLIProxyAPI', stars: 61373, lang: 'Go', cat: 'AI Tools & LLMs', hot: false, desc: 'Wraps Codex, Claude Code, Grok & Gemini CLI OAuth backends as OpenAI/Claude APIs' },
    { name: 'lyswhut/lx-music-desktop', url: 'https://github.com/lyswhut/lx-music-desktop', stars: 56844, lang: 'TypeScript', cat: 'Asian Platforms', hot: false, desc: 'Desktop music player aggregating Chinese music platform sources' },
    { name: 'WerWolv/ImHex', url: 'https://github.com/WerWolv/ImHex', stars: 56469, lang: 'C++', cat: 'Protocols & Formats', hot: false, desc: 'Hex editor for reverse engineers with pattern language for binary formats' },
    { name: 'elder-plinius/CL4R1T4S', url: 'https://github.com/elder-plinius/CL4R1T4S', stars: 54551, lang: 'Docs', cat: 'AI Tools & LLMs', hot: false, desc: 'Leaked system prompts and tool specs across major AI platforms' },
    { name: 'skylot/jadx', url: 'https://github.com/skylot/jadx', stars: 52486, lang: 'Java', cat: 'RE Tooling', hot: false, desc: 'Dex to Java decompiler for Android apps' },
    { name: 'team-spotube/spotube', url: 'https://github.com/team-spotube/spotube', stars: 51591, lang: 'Kotlin', cat: 'Unofficial APIs', hot: false, desc: 'Cross-platform Spotify client streaming audio from other sources' },
    { name: 'x64dbg/x64dbg', url: 'https://github.com/x64dbg/x64dbg', stars: 50711, lang: 'C++', cat: 'RE Tooling', hot: false, desc: 'Open source user-mode debugger for Windows' },
    { name: 'AlistGo/alist', url: 'https://github.com/AlistGo/alist', stars: 50580, lang: 'Go', cat: 'Asian Platforms', hot: false, desc: 'WebDAV server mounting cloud drives via their private APIs' },
    { name: 'Wei-Shaw/sub2api', url: 'https://github.com/Wei-Shaw/sub2api', stars: 48212, lang: 'Go', cat: 'AI Tools & LLMs', hot: false, desc: 'Relay exposing Claude, OpenAI, Gemini & Grok subscriptions as unified APIs' },
    { name: 'mitmproxy/mitmproxy', url: 'https://github.com/mitmproxy/mitmproxy', stars: 48130, lang: 'Python', cat: 'Protocols & Formats', hot: false, desc: 'Interactive TLS-capable intercepting HTTP proxy' },
    { name: 'SunshineStream/Sunshine', url: 'https://github.com/SunshineStream/Sunshine', stars: 45525, lang: 'C++', cat: 'Protocols & Formats', hot: false, desc: 'Self-hosted NVIDIA GameStream protocol host for Moonlight clients' }
  ];

  function renderFinder() {
    const q = ($('#f-query').value || '').trim().toLowerCase();
    const cat = $('#f-cat').value;
    const sort = $('#f-sort').value;
    let list = REPOS.filter(r => {
      if (cat !== 'all' && r.cat !== cat) return false;
      if (sort === 'hot' && !r.hot) return false;
      if (!q) return true;
      return (r.name + ' ' + r.desc + ' ' + r.lang + ' ' + r.cat).toLowerCase().includes(q);
    });
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => b.stars - a.stars);

    $('#f-count').textContent = String(list.length);
    const totalStars = list.reduce((s, r) => s + r.stars, 0);
    $('#f-stars').textContent = totalStars >= 1e6 ? (totalStars / 1e6).toFixed(1) + 'M' : Math.round(totalStars / 1e3) + 'K';
    $('#finder-list').innerHTML = list.map(r =>
      '<div class="finder-row"><div><a href="' + r.url + '" target="_blank" rel="noopener noreferrer">' + r.name + ' &nearr;</a>' +
      '<div class="finder-desc">' + r.desc + '</div></div>' +
      '<span class="finder-meta">' + (r.stars / 1000).toFixed(1).replace(/\.0$/, '') + 'k ★ &middot; ' + r.lang + '</span></div>'
    ).join('') || '<div style="padding:18px;color:var(--mut);font-size:13px">No matches in this subset — try the full 17,597-tool web search.</div>';
  }
  $('#f-query').addEventListener('input', renderFinder);
  $('#f-cat').addEventListener('change', renderFinder);
  $('#f-sort').addEventListener('change', renderFinder);
  renderFinder();

  /* 7. Resurrected & Hot Filter */
  $$('.era-filters .pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.era-filters .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const era = btn.dataset.era;
      $$('#timeline-grid .v-card').forEach(card => {
        card.style.display = (era === 'all' || card.dataset.era === era) ? '' : 'none';
      });
    });
  });

  /* 8. Setup Builder Tabs */
  const SETUPS = {
    skill: {
      file: 'terminal — Universal Agent Skill (Recommended)',
      code: '# Install the find-reverse-engineered skill for Claude Code, Cursor & agents\nnpx skills add alexgaoth/awesome-reverse-engineered'
    },
    plugin: {
      file: 'claude code — Marketplace Plugin',
      code: '/plugin install reverse-engineered --marketplace alexgaoth/awesome-reverse-engineered'
    },
    mcp: {
      file: 'terminal — MCP Server via uvx (Claude Code)',
      code: 'claude mcp add reverse-engineered -- uvx --from "git+https://github.com/alexgaoth/awesome-reverse-engineered#subdirectory=mcp" reverse-engineered-mcp'
    },
    json: {
      file: 'mcp.json — Claude Desktop, Cursor, Any MCP Client',
      code: JSON.stringify({
        mcpServers: {
          'reverse-engineered': {
            command: 'uvx',
            args: [
              '--from',
              'git+https://github.com/alexgaoth/awesome-reverse-engineered#subdirectory=mcp',
              'reverse-engineered-mcp'
            ]
          }
        }
      }, null, 2)
    },
    cli: {
      file: 'terminal — Standalone Python CLI (stdlib only)',
      code: [
        'curl -sL https://raw.githubusercontent.com/alexgaoth/awesome-reverse-engineered/main/plugin/skills/find-reverse-engineered/scripts/re_index.py -o re_index.py',
        'python3 re_index.py search tuya local          # ranked matches',
        'python3 re_index.py info make-all/tuya-local   # entry + README excerpt',
        'python3 re_index.py clone make-all/tuya-local  # shallow clone into vendor/'
      ].join('\n')
    }
  };

  function setSetup(k) {
    $('#setup-file').textContent = SETUPS[k].file;
    $('#setup-code').textContent = SETUPS[k].code;
    $$('.setup-tabs .pill-btn').forEach(b => b.classList.toggle('active', b.dataset.setup === k));
  }
  $$('.setup-tabs .pill-btn').forEach(b => b.addEventListener('click', () => setSetup(b.dataset.setup)));
  setSetup('skill');

  /* 9. Copy buttons & Accordion */
  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.copy);
      if (!target) return;
      navigator.clipboard?.writeText(target.textContent);
      const orig = btn.textContent;
      btn.textContent = 'Copied'; btn.classList.add('ok');
      setTimeout(() => { btn.textContent = orig; btn.classList.remove('ok'); }, 1400);
    });
  });

  $$('#gotchas .acc-btn').forEach(btn => {
    btn.addEventListener('click', () => btn.parentElement.classList.toggle('open'));
  });

  /* 10. Strict Click/Touch-triggered 4-step Follow Gate Modal (exact Sapper behavior) */
  const UNLOCK_KEY = 'are_fg_unlocked_v1';
  const STEPS_KEY = 'are_fg_steps_v1';
  const REQUIRED = ['x', 'x2', 'yt', 'tg'];
  const LABELS = { x: 'Follow ↗', x2: 'Follow ↗', yt: 'Subscribe ↗', tg: 'Join ↗' };

  const fgBackdrop = $('#fg-backdrop');
  const fgFill = $('#fg-fill');
  const fgCount = $('#fg-count');
  const fgLockPill = $('#fg-lock-pill');
  const fgStepEls = $$('[data-fg-step]');

  let doneSteps = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STEPS_KEY) || '[]');
    if (Array.isArray(saved)) doneSteps = saved.filter(k => REQUIRED.includes(k));
  } catch {}

  function isUnlocked() {
    try { return localStorage.getItem(UNLOCK_KEY) === '1'; } catch { return false; }
  }

  function openGateModal() {
    if (!fgBackdrop || isUnlocked()) return;
    fgBackdrop.classList.add('open');
    fgBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fg-modal-open');
  }

  function closeGateModal() {
    if (!fgBackdrop) return;
    fgBackdrop.classList.remove('open');
    fgBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fg-modal-open');
  }

  function renderGateModal() {
    const unlocked = isUnlocked();
    const count = unlocked ? REQUIRED.length : doneSteps.length;
    if (fgFill) fgFill.style.width = ((count / REQUIRED.length) * 100) + '%';
    if (fgCount) fgCount.textContent = count + ' / ' + REQUIRED.length + ' completed';
    if (fgLockPill) fgLockPill.textContent = unlocked ? 'UNLOCKED' : 'LOCKED';
    if (fgBackdrop) fgBackdrop.classList.toggle('unlocked', unlocked);

    fgStepEls.forEach(el => {
      const k = el.getAttribute('data-fg-step');
      const done = unlocked || doneSteps.includes(k);
      el.classList.toggle('done', done);
      const act = el.querySelector('[data-fg-act]');
      if (act) act.textContent = done ? '✓ Done' : (LABELS[k] || 'Open ↗');
    });
  }

  fgStepEls.forEach(el => {
    el.addEventListener('click', (e) => {
      const k = el.getAttribute('data-fg-step');
      if (doneSteps.includes(k)) { e.preventDefault(); return; }
      doneSteps.push(k);
      try { localStorage.setItem(STEPS_KEY, JSON.stringify(doneSteps)); } catch {}
      if (REQUIRED.every(req => doneSteps.includes(req))) {
        try { localStorage.setItem(UNLOCK_KEY, '1'); } catch {}
        renderGateModal();
        setTimeout(() => closeGateModal(), 380);
      } else {
        renderGateModal();
      }
    });
  });

  function interceptLockedInteraction(e) {
    if (isUnlocked()) return;
    const target = e.target;
    if (target && target.closest && target.closest('#fg-modal')) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    openGateModal();
  }

  document.addEventListener('click', interceptLockedInteraction, true);
  document.addEventListener('pointerdown', interceptLockedInteraction, true);
  document.addEventListener('touchstart', interceptLockedInteraction, { capture: true, passive: false });
  document.addEventListener('keydown', (e) => {
    if (!isUnlocked() && fgBackdrop && fgBackdrop.classList.contains('open') && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  renderGateModal();
})();
