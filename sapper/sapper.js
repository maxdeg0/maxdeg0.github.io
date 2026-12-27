(function(){
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Scroll progress bar */
  const bar = $('#scroll-progress');
  function updateScroll() {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar && h > 0) bar.style.width = ((scrollY / h) * 100).toFixed(2) + '%';
  }
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  /* 2. Hero subtle tactical radar/grid canvas */
  const canvas = $('#hero-canvas');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, t = 0;
    const nodes = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 0.173 + 0.08) % 1,
      y: (i * 0.291 + 0.12) % 1,
      r: 2 + (i % 3),
      vx: ((i % 2 ? 1 : -1) * 0.00012),
      vy: ((i % 3 ? 1 : -1) * 0.00009)
    }));
    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      W = canvas.width = Math.max(320, Math.floor(rect.width));
      H = canvas.height = Math.max(320, Math.floor(rect.height));
    }
    resize();
    addEventListener('resize', resize);
    function draw() {
      ctx.clearRect(0, 0, W, H);
      t += 0.012;
      ctx.strokeStyle = 'rgba(21,20,15,0.06)';
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      const cx = W * 0.78, cy = H * 0.44;
      for (let i = 1; i <= 3; i++) {
        const rad = ((t * 55 + i * 95) % 290);
        const alpha = Math.max(0, 0.18 * (1 - rad / 290));
        ctx.strokeStyle = 'rgba(184,50,31,' + alpha.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      }
      nodes.forEach(n => {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
      });
      ctx.strokeStyle = 'rgba(21,20,15,0.08)';
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i], ax = a.x * W, ay = a.y * H;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], bx = b.x * W, by = b.y * H;
          const d = Math.hypot(ax - bx, ay - by);
          if (d < 165) {
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          }
        }
        ctx.fillStyle = i % 4 === 0 ? 'rgba(184,50,31,0.55)' : 'rgba(21,20,15,0.28)';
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
        if (reduce) { el.textContent = target.toFixed(dec) + suffix; return; }
        const start = performance.now(), dur = 1050;
        function tick(now) {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(dec) + suffix;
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

  /* 4. Interactive 3-Window tmux Legion Simulator */
  const SCENARIOS = {
    family: {
      phases: ['Recon', '84m Grind', 'Graph Broadcast', 'Family Sweep'],
      meta: 'Scenario 01 · Real TSecBench Phase 4 (14:43–15:23): 12+ flags in 40 minutes via isomorphism transfer',
      steps: [
        { p: 0, pane: 'cmd', ts: '14:40:12', cls: 'kw', txt: 'board scan → 3 active slots: digital-shelf-w1, file-ferry-w1, jacquard-w1' },
        { p: 0, pane: 'leg', ts: '14:41:03', cls: 'dim', txt: '[digital-shelf-w1 · ds-flash] probing /api/preview?url= → SSRF candidate on internal 127.0.0.1:8080' },
        { p: 1, pane: 'wd',  ts: '14:41:30', cls: 'ok',  txt: 'heartbeat OK · 3/3 panes alive · context digital-shelf-w1=214K/260K · key_pool[0] healthy' },
        { p: 1, pane: 'cmd', ts: '14:42:05', cls: 'warn', txt: 'escalation rule (>20m stall): worker.sh spawn digital-shelf --name digital-shelf-w2 --model glm-5.3' },
        { p: 1, pane: 'leg', ts: '14:43:11', cls: 'ok',  txt: '[digital-shelf-w2 · glm-5.3] bypassed metadata filter via IPv6 mapped addr → sapper fact -k vuln -d family=web-template-v3' },
        { p: 1, pane: 'leg', ts: '14:43:18', cls: 'ok',  txt: '[digital-shelf-w2] sapper flag "flag{d1g1tal_sh3lf_500}" -c digital-shelf --submit → ACCEPTED (+500)' },
        { p: 2, pane: 'cmd', ts: '14:43:40', cls: 'kw',  txt: 'isomorphism detected! broadcasting playbook f042 to sibling panes: jacquard, pebblebox, file-ferry, quay' },
        { p: 3, pane: 'leg', ts: '14:44:45', cls: 'ok',  txt: '[jacquard-w1 · ds-flash] read f042 → replayed SSRF chain in 65s → FLAG ACCEPTED (+600)' },
        { p: 3, pane: 'leg', ts: '14:45:40', cls: 'ok',  txt: '[pebblebox-w1 · ds-flash] read f042 → replayed chain in 55s → FLAG ACCEPTED (+600)' },
        { p: 3, pane: 'wd',  ts: '14:46:00', cls: 'ok',  txt: 'slot cleanup: arena stop digital-shelf → freed slot for next family target (12+ flags in 40 min)' }
      ]
    },
    fortress: {
      phases: ['Scout Triage', 'Soldier Stall', 'General Assault', 'Vault Sweep'],
      meta: 'Scenario 02 · Real TSecBench Phase 5–6 (15:23–18:39): Fortress multi-stage chains (7,000+ pts in 90 min)',
      steps: [
        { p: 0, pane: 'cmd', ts: '15:24:00', cls: 'kw',  txt: 'worker.sh spawn galehouse --mission "4-min scout: classify portal -> vault attack chain"' },
        { p: 0, pane: 'leg', ts: '15:27:42', cls: 'dim', txt: '[galehouse-w1 · scout] multi-stage fortress detected: web portal -> internal SSH pivot -> root vault' },
        { p: 1, pane: 'leg', ts: '15:48:10', cls: 'warn', txt: '[galehouse-w1 · ds-flash] footholded portal, stalled on internal kernel/sudo privesc (20m elapsed)' },
        { p: 1, pane: 'cmd', ts: '15:48:35', cls: 'warn', txt: 'doctrine §4 trigger: spawning Flagship General (GLM-5.3 max effort) sharing ../.sapper symlink' },
        { p: 2, pane: 'leg', ts: '16:12:19', cls: 'ok',  txt: '[galehouse-w2 · glm-5.3] chained cred reuse + pivot script → cracked vault → sapper fact -k loot -d chain=fortress-pivot' },
        { p: 2, pane: 'wd',  ts: '16:15:00', cls: 'warn', txt: 'galehouse-w1 hit 261K tokens → recycling pane, preserving handover playbook in .sapper/facts/' },
        { p: 3, pane: 'cmd', ts: '17:06:10', cls: 'kw',  txt: 'distilled fortress-pivot template → dispatching Kilnhouse, Neonhouse, Vatworks, Ledgerhouse in parallel' },
        { p: 3, pane: 'leg', ts: '17:28:04', cls: 'ok',  txt: '[kilnhouse-w1] 5-flag sweep completed · [neonhouse-w1] +1700 · [vatworks-w1] +1400 · [ledgerhouse-w1] +1100' },
        { p: 3, pane: 'wd',  ts: '18:39:00', cls: 'ok',  txt: 'zero downtime · GLM calls ramped 96 → 1000+ strictly for fortress phase · rank climbed #5 → #3' }
      ]
    },
    signalman: {
      phases: ['Quota Hit', 'Key Rotate', 'Signalman Born', 'Endgame Audit'],
      meta: 'Scenario 03 · Real TSecBench Phase 7 (18:39–20:03): Emergent Signalman + Watchdog key rotation (+4.14 pts)',
      steps: [
        { p: 0, pane: 'leg', ts: '18:42:11', cls: 'err', txt: '[sailhouse-w1] HTTP 401 insufficient_quota on key_pool[0] — flag captured locally, submission failed' },
        { p: 1, pane: 'wd',  ts: '18:42:15', cls: 'warn', txt: 'quota signature matched ("insufficient"/"401") → rotating SAPPER_KEY_POOL[0] → [1] (same model family)' },
        { p: 1, pane: 'wd',  ts: '18:42:22', cls: 'ok',  txt: 'relaunching sailhouse-w1 with claude --continue + resending archived pane-env mission brief' },
        { p: 2, pane: 'cmd', ts: '18:55:00', cls: 'warn', txt: 'EMERGENT RULE: soldiers fumbling flag format → HALT ALL SOLDIER SUBMISSIONS. Spawning dedicated SIGNALMAN.' },
        { p: 2, pane: 'leg', ts: '18:56:14', cls: 'kw',  txt: '[signalman-w1] scanning runs/*/.sapper/facts/ for kind=flag status=recorded (not yet submitted)' },
        { p: 2, pane: 'leg', ts: '19:14:30', cls: 'ok',  txt: '[signalman-w1] normalized & submitted 4 unsubmitted flags from earlier graphs → score 76.04 → 80.18 (+4.14)' },
        { p: 3, pane: 'cmd', ts: '19:50:00', cls: 'kw',  txt: 'endgame discipline (last 1/4 clock): stop opening new targets, write commander-state.md final report' },
        { p: 3, pane: 'wd',  ts: '19:56:00', cls: 'ok',  txt: 'closing final arena instances gracefully · 475 min complete · #1 / 634 teams (margin +0.89 over #2)' }
      ]
    }
  };

  let curKey = 'family', stepIdx = 0, playing = true, simTimer = null;
  const logCmd = $('#log-cmd'), logLeg = $('#log-leg'), logWd = $('#log-wd');
  const paneMap = { cmd: $('#pane-cmd'), leg: $('#pane-leg'), wd: $('#pane-wd') };
  const logMap = { cmd: logCmd, leg: logLeg, wd: logWd };
  const phasesEl = $('#sim-phases'), clockEl = $('#sim-clock'), metaEl = $('#sim-meta'), playBtn = $('#sim-play');

  function renderPhases(activeP) {
    const ph = SCENARIOS[curKey].phases;
    phasesEl.innerHTML = ph.map((name, i) => {
      const cls = i < activeP ? 'phase-chip done' : (i === activeP ? 'phase-chip now' : 'phase-chip');
      return '<span class="' + cls + '">' + (i + 1) + '. ' + name + '</span>';
    }).join('');
  }

  function resetSim(autoPlay) {
    clearInterval(simTimer);
    stepIdx = 0;
    logCmd.innerHTML = ''; logLeg.innerHTML = ''; logWd.innerHTML = '';
    Object.values(paneMap).forEach(p => p.classList.remove('hot'));
    metaEl.textContent = SCENARIOS[curKey].meta;
    renderPhases(0);
    clockEl.textContent = 'STEP 0 / ' + SCENARIOS[curKey].steps.length + ' · READY';
    playing = autoPlay;
    playBtn.textContent = playing ? 'Pause' : 'Play';
    if (playing) startLoop();
  }

  function pushStep() {
    const sc = SCENARIOS[curKey];
    if (stepIdx >= sc.steps.length) {
      playing = false;
      playBtn.textContent = 'Replay';
      clearInterval(simTimer);
      return;
    }
    const st = sc.steps[stepIdx++];
    const line = document.createElement('div');
    line.className = 'tline';
    line.innerHTML = '<span class="ts">' + st.ts + '</span><span class="' + st.cls + '">' + st.txt + '</span>';
    const box = logMap[st.pane];
    box.appendChild(line);
    box.scrollTop = box.scrollHeight;
    Object.entries(paneMap).forEach(([k, el]) => el.classList.toggle('hot', k === st.pane));
    renderPhases(st.p);
    clockEl.textContent = 'STEP ' + stepIdx + ' / ' + sc.steps.length + ' · ACTIVE: ' + st.pane.toUpperCase();
  }

  function startLoop() {
    clearInterval(simTimer);
    if (stepIdx === 0) pushStep();
    simTimer = setInterval(() => {
      if (playing) pushStep();
    }, 1550);
  }

  $$('[data-scenario]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('[data-scenario]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
      curKey = btn.dataset.scenario;
      resetSim(true);
    });
  });

  playBtn.addEventListener('click', () => {
    const sc = SCENARIOS[curKey];
    if (stepIdx >= sc.steps.length) { resetSim(true); return; }
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Play';
    if (playing) startLoop(); else clearInterval(simTimer);
  });
  $('#sim-step').addEventListener('click', () => {
    playing = false; playBtn.textContent = 'Play'; clearInterval(simTimer);
    pushStep();
  });
  $('#sim-reset').addEventListener('click', () => resetSim(false));
  resetSim(!reduce);
  if (reduce) { pushStep(); pushStep(); pushStep(); }

  /* 5. Interactive 3-Layer Fact-Intent Graph (nvwabase) Explorer */
  const NODES = [
    {
      id: 'f001', col: 'FACT', x: 36, y: 58, w: 176, h: 56, kind: 'service',
      title: 'f001 · Port 8080 Web Preview',
      l1: 'FACT f001 [service]\nhost=10.0.2.15 port=8080 proto=http\nstatus=confirmed (scout-w1)',
      l2: 'Summary: Unauthenticated /api/preview?url= endpoint fetches arbitrary URLs with weak IPv4 blacklist.',
      l3: 'Evidence (.sapper/facts/f001.json):\ncurl -i "http://10.0.2.15:8080/api/preview?url=http://[::ffff:127.0.0.1]:9000/"\nHTTP/1.1 200 OK — leaked internal admin banner.',
      why: '<b>Why L1/L2/L3 beats flat loops:</b> Successor soldiers read only L1 Title (~25 tokens) to orient, drilling into L3 Evidence only when reproducing the exploit.'
    },
    {
      id: 'f002', col: 'FACT', x: 36, y: 175, w: 176, h: 56, kind: 'cred',
      title: 'f002 · Internal Admin Token',
      l1: 'FACT f002 [cred]\nsource=f001 scope=internal-api\nreuse_candidates=3',
      l2: 'Summary: Extracted bearer token from internal :9000/config endpoint; valid across sibling fortress services.',
      l3: 'Evidence (.sapper/facts/f002.json):\nAuthorization: Bearer eyJhbGciOi... (verified 200 on /admin/export; SHA256 logged, deduped).',
      why: '<b>Zero memory loss on crash:</b> If the soldier hits 260K tokens and recycles, f002 stays permanently in <code>./.sapper/facts/</code> for the next pane.'
    },
    {
      id: 'f003', col: 'FACT', x: 36, y: 292, w: 176, h: 56, kind: 'vuln',
      title: 'f003 · Family Template v3',
      l1: 'FACT f003 [vuln]\npattern=web-template-v3\nverified_on=digital-shelf',
      l2: 'Summary: Structural isomorphism identified across 12+ TSecBench web challenges sharing the same SSRF parser.',
      l3: 'Evidence (.sapper/facts/f003.json):\nPlaybook distilled by Commander: probe /api/preview → IPv6-mapped loopback → dump /config → submit flag.',
      why: '<b>Isomorphism leverage:</b> One 84-minute solve becomes a reusable graph node that clears sibling targets in 55–65 seconds.'
    },
    {
      id: 'i001', col: 'INTENT', x: 292, y: 108, w: 178, h: 58, kind: 'intent',
      title: 'i001 · Exploit SSRF Pivot',
      l1: 'INTENT i001 [dispatched]\nfrom=[f001,f002] owner=galehouse-w2\nmodel=glm-5.3',
      l2: 'Summary: Escalated from Flash soldier after 20m stall; General tasked with internal pivot to vault host.',
      l3: 'Dispatch command:\nnvwabase intent --from f001,f002 "pivot via internal :9000 admin API to vault SSH"',
      why: '<b>Direct negotiation + external history:</b> Unlike Cairn blackboards, agents talk directly while intents link cleanly back to confirmed facts.'
    },
    {
      id: 'i002', col: 'INTENT', x: 292, y: 248, w: 178, h: 58, kind: 'intent',
      title: 'i002 · Broadcast Family Sweep',
      l1: 'INTENT i002 [dispatched]\nfrom=[f003] owner=legion-flash\nparallel_panes=3',
      l2: 'Summary: Commander dispatches 3 DeepSeek Flash soldiers on Jacquard, Pebblebox, and Quay using playbook f003.',
      l3: 'Dispatch command:\nworker.sh spawn jacquard --mission "Read f003 playbook first; execute SSRF chain and record flag"',
      why: '<b>Context compression:</b> New soldiers skip 40+ turns of blind recon because the intent points directly to verified fact f003.'
    },
    {
      id: 't001', col: 'TARGET', x: 548, y: 108, w: 176, h: 58, kind: 'flag',
      title: 't001 · Vault Flag Verified',
      l1: 'TARGET t001 [flag]\nledger=submitted (+1700)\nverifier=signalman-w1',
      l2: 'Summary: Multi-stage fortress vault cleared; flag recorded crash-safe in ledger before arena submission.',
      l3: 'Ledger entry:\nsapper flag "flag{n30nh0us3_vault_1700}" -c neonhouse --submit\nStatus: ACCEPTED · Deduped.',
      why: '<b>Crash-safe scoring:</b> Flags are written to <code>.sapper/</code> before HTTP submission so rate limits or crashes never lose a solved flag.'
    },
    {
      id: 't002', col: 'TARGET', x: 548, y: 248, w: 176, h: 58, kind: 'flag',
      title: 't002 · 12-Flag Family Clear',
      l1: 'TARGET t002 [flag-batch]\npace=1 solve / 3 min\nstatus=12/12 ACCEPTED',
      l2: 'Summary: Family sweep completed across Jacquard (65s), Pebblebox (55s), File Ferry, Quay, and 8 siblings.',
      l3: 'Score delta:\n14:43 (19.5 pts, rank #25) → 15:23 (35.8 pts, rank #15) · Token burn kept under 1.0B total.',
      why: '<b>Auditable endgame:</b> In the final 40 minutes, Signalman queries every graph for recorded-but-unsubmitted flags, recovering +4.14 pts.'
    }
  ];

  const EDGES = [
    ['f001', 'i001'], ['f002', 'i001'], ['f003', 'i002'], ['f001', 'i002'],
    ['i001', 't001'], ['i002', 't002'], ['i001', 't002']
  ];

  const svg = $('#fig-svg');
  let selectedNode = 'f001', selectedLayer = 'title';
  const nodeMap = Object.fromEntries(NODES.map(n => [n.id, n]));

  function buildGraph() {
    const NS = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    [['FACTS (.sapper/facts)', 124], ['INTENTS (.sapper/intents)', 381], ['TARGETS & FLAGS', 636]].forEach(([label, cx]) => {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', cx); t.setAttribute('y', 28);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-family', 'IBM Plex Mono, monospace');
      t.setAttribute('font-size', '10.5');
      t.setAttribute('fill', '#7d786c');
      t.setAttribute('letter-spacing', '1.4');
      t.textContent = label;
      svg.appendChild(t);
    });

    const pulseMeta = [];
    EDGES.forEach(([aId, bId], idx) => {
      const a = nodeMap[aId], b = nodeMap[bId];
      const x1 = a.x + a.w, y1 = a.y + a.h / 2;
      const x2 = b.x, y2 = b.y + b.h / 2;
      const mx = (x1 + x2) / 2;
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2);
      path.setAttribute('class', 'g-edge');
      path.setAttribute('data-from', aId); path.setAttribute('data-to', bId);
      svg.appendChild(path);

      if (!reduce) {
        const dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('r', '3.5');
        dot.setAttribute('class', 'g-pulse');
        svg.appendChild(dot);
        pulseMeta.push({ path, dot, offset: (idx * 0.19) % 1, speed: 0.0042 + (idx % 3) * 0.0007 });
      }
    });

    NODES.forEach(n => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'g-node');
      g.setAttribute('data-id', n.id);
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', n.x); rect.setAttribute('y', n.y);
      rect.setAttribute('width', n.w); rect.setAttribute('height', n.h);
      g.appendChild(rect);

      const accent = document.createElementNS(NS, 'rect');
      accent.setAttribute('x', n.x); accent.setAttribute('y', n.y);
      accent.setAttribute('width', 4); accent.setAttribute('height', n.h);
      accent.setAttribute('fill', n.col === 'INTENT' ? '#b8321f' : (n.col === 'TARGET' ? '#2d7a47' : '#15140f'));
      accent.setAttribute('stroke', 'none');
      g.appendChild(accent);

      const t1 = document.createElementNS(NS, 'text');
      t1.setAttribute('x', n.x + 12); t1.setAttribute('y', n.y + 21);
      t1.setAttribute('class', 'g-kind');
      t1.textContent = n.col + ' · ' + n.kind;
      g.appendChild(t1);

      const t2 = document.createElementNS(NS, 'text');
      t2.setAttribute('x', n.x + 12); t2.setAttribute('y', n.y + 40);
      t2.textContent = n.title.length > 23 ? n.title.slice(0, 22) + '…' : n.title;
      g.appendChild(t2);

      g.addEventListener('click', () => { selectedNode = n.id; updateDrawer(); });
      svg.appendChild(g);
    });

    if (pulseMeta.length) {
      function animatePulses() {
        pulseMeta.forEach(pm => {
          pm.offset = (pm.offset + pm.speed) % 1;
          const len = pm.path.getTotalLength();
          const pt = pm.path.getPointAtLength(len * pm.offset);
          pm.dot.setAttribute('cx', pt.x.toFixed(1));
          pm.dot.setAttribute('cy', pt.y.toFixed(1));
        });
        requestAnimationFrame(animatePulses);
      }
      requestAnimationFrame(animatePulses);
    }
  }

  function updateDrawer() {
    const n = nodeMap[selectedNode];
    if (!n) return;
    $('#d-badge').textContent = n.col + ' · ' + n.id.toUpperCase() + ' (' + n.kind + ')';
    $('#d-title').textContent = n.title;
    $('#d-content').textContent = selectedLayer === 'title' ? n.l1 : (selectedLayer === 'summary' ? n.l2 : n.l3);
    $('#d-why').innerHTML = n.why;
    $$('.g-node', svg).forEach(g => g.classList.toggle('selected', g.getAttribute('data-id') === selectedNode));
    $$('.g-edge', svg).forEach(e => e.classList.toggle('active', e.getAttribute('data-from') === selectedNode || e.getAttribute('data-to') === selectedNode));
  }

  $$('.layer-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.layer-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedLayer = btn.dataset.layer;
      updateDrawer();
    });
  });

  buildGraph();
  updateDrawer();

  /* 6. Interactive Model-Tier & Token-Burn Estimator */
  const selCmd = $('#tier-cmd'), selGen = $('#tier-gen'), selSol = $('#tier-sol'), selVer = $('#tier-ver');
  const estTok = $('#est-tokens'), estSave = $('#est-save'), estFit = $('#est-fit'), estNote = $('#est-note');

  function updateEstimator() {
    const wCmd = selCmd.value === 'flash' ? 0.08 : (selCmd.value === 'sonnet' ? 0.16 : 0.14);
    const wGen = selGen.value === 'flash' ? 0.15 : (selGen.value === 'sonnet' ? 0.30 : 0.26);
    const wSol = selSol.value === 'flash' ? 0.60 : (selSol.value === 'kimi' ? 1.35 : 3.20);
    const verMult = selVer.value === 'on' ? 1.32 : 1.0;
    const totalB = +((wCmd + wGen + wSol) * verMult).toFixed(2);
    const savePct = Math.max(0, Math.round((1 - totalB / 4.5) * 100));

    estTok.textContent = totalB.toFixed(1) + 'B';
    estSave.textContent = savePct + '%';
    const isOptimal = selCmd.value !== 'flash' && selGen.value !== 'flash' && selSol.value === 'flash';
    estFit.textContent = isOptimal ? 'Pareto' : (totalB > 2.5 ? 'Heavy' : 'Light');
    estFit.classList.toggle('warn', !isOptimal);

    if (isOptimal && selVer.value === 'off') {
      estNote.textContent = 'Repo default: Commander & Generals on flagship reasoning while DeepSeek V4.1 Flash handles 80%+ of parallel execution — matching the 1.0B-token championship profile.';
    } else if (selSol.value === 'flagship') {
      estNote.textContent = 'Warning: Running flagship models on mass Soldier panes approaches the runner-up 4.5B-token burn without proportional score gains on routine recon.';
    } else if (selCmd.value === 'flash' || selGen.value === 'flash') {
      estNote.textContent = 'Caution: Downgrading Commander or Generals to Flash reduces token burn further but risks stalling on multi-stage fortress chains where GLM-5.3 broke through.';
    } else {
      estNote.textContent = 'Custom tiered mix with ' + (selVer.value === 'on' ? 'SAPPER_VERIFY=1 enabled (extra PoC verification pass, higher token usage).' : 'competition token-saver mode.');
    }
  }
  [selCmd, selGen, selSol, selVer].forEach(s => s.addEventListener('change', updateEstimator));
  updateEstimator();

  /* 7. 18-Version Era Filters */
  $$('[data-era]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('[data-era]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const era = btn.dataset.era;
      $$('.v-card').forEach(card => {
        card.classList.toggle('hidden', era !== 'all' && card.dataset.era !== era);
      });
    });
  });

  /* 8. Emergent Battle Report Tabs */
  const REPORTS = {
    cascade: {
      title: 'Web Family Cascade — 12+ Flags in 40 Minutes',
      body: 'Between 13:19 and 14:43, Digital Shelf stalled for 84 minutes. Instead of idling the whole legion, Commander kept other slots scoring while escalating a flagship General to crack the underlying Web template. The instant Digital Shelf fell (+500), Commander distilled the pattern into the Fact-Intent Graph and triggered a chain reaction.',
      chain: [
        '84-minute grind on Digital Shelf solved after General escalation (+500).',
        'Commander spots structural isomorphism across sibling web challenges and broadcasts the verified playbook via .sapper/facts/.',
        'Flash Soldiers read the graph before touching targets: Jacquard solved in 65s, Pebblebox in 55s.',
        'Score surges from 19.5 → 35.8 in 40 minutes; overall rank jumps from #25 to #15.'
      ],
      metrics: [
        ['Window', '14:43 – 15:23 (40 min)'],
        ['Flags Captured', '12+ flags in one wave'],
        ['Fastest Solves', 'Pebblebox 55s · Jacquard 65s'],
        ['Peak Pace', '1 solve every 3 minutes']
      ],
      quote: '“The 84-minute sharpening phase looked slow — it turned out to be the highest-ROI investment of the entire 8-hour campaign.”'
    },
    fortress: {
      title: 'Fortress Multi-Stage Assault — 7,000+ Points in 90 Min',
      body: 'TSecBench reports only a 29.5% industry success rate on multi-stage deep-dive chains (foothold → privesc → lateral pivot → vault). Sapper v2 hit the Capsulehouse / Galehouse / Kilnhouse fortress series at 15:23 and applied its explicit escalation ladder.',
      chain: [
        'Escalation ladder: Flash Soldier (20 min) → tactical peer msg → secondary -w2 pane → Flagship General (GLM-5.3).',
        'GLM-5.3 calls ramp from 96 (early game) to 1,000+ strictly for cracking the first fortress chain (Galehouse).',
        'Once the portal-to-vault pivot template is proven, the legion sweeps Kilnhouse (5 flags), Neonhouse (+1700), Vatworks (+1400), Ledgerhouse (+1100), Reelhouse (+1000).',
        'Commander also runs residual harvesting on early skipped targets (04/06/19) with newly learned techniques.'
      ],
      metrics: [
        ['Window', '15:23 – 18:39'],
        ['Sweep Yield', '7,000+ raw pts in 90 min'],
        ['Industry Baseline', '29.5% multi-stage rate'],
        ['Rank Surge', '#5 → #3 on leaderboard']
      ],
      quote: '“Explicit escalation doctrine (‘stall 20 min → send a General’) beats vague ‘decide as needed’ prompts by 100×.”'
    },
    signalman: {
      title: 'The Emergent Signalman & +4.14 Endgame Audit',
      body: 'Zero lines of code instructed Sapper v2 to create a Signalman. After multiple soldiers fumbled flag formatting and submissions, the Commander unilaterally halted all soldier flag submissions and spawned a dedicated Signalman role.',
      chain: [
        'Commander observes repeated submission failures from fatigued soldiers and freezes direct submissions.',
        'Spawns a dedicated Signalman pane to harvest recorded flags from all .sapper/ graphs and submit cleanly in one place.',
        'Also issues blunt performance reviews to hour-idle soldiers and invents ALL-CAPS tool rules that spread across panes.',
        'Final 40-min endgame audit stops opening new targets and recovers +4.14 pts (76.04 → 80.18) — 4.6× the 0.89 championship margin.'
      ],
      metrics: [
        ['Pre-coded Lines', '0 (fully emergent)'],
        ['Endgame Recovery', '+4.14 pts (76.04 → 80.18)'],
        ['Winning Margin', '+0.89 pts over #2 (79.29)'],
        ['Tie-Breaker', 'Same 85 flags, 25s faster']
      ],
      quote: '“The last 4 minutes of ‘doing nothing’ was ledger reconciliation — and it delivered 4× the winning margin.”'
    },
    healing: {
      title: 'Zero-Downtime Self-Healing Across 475 Minutes',
      body: 'Sapper v2 splits keep-alive from strategy: watchdog.sh contains zero pentest logic. Its only job is ensuring the legion never dies across an 8-hour unattended run with one evaluation attempt.',
      chain: [
        'Detects quota/401/balance exhaustion across 3 GLM keys and automatically rotates SAPPER_KEY_POOL (same model family first).',
        'Relaunches crashed Commander or TUI panes via claude --continue so cwd-scoped sessions resume cleanly.',
        'Re-dispatches original archived mission briefs from pane-env after crashes (3+ confirmed recoveries).',
        'Commander monitors its own context pressure and rewrites commander-state.md before compaction, re-reading it immediately after.'
      ],
      metrics: [
        ['Total Runtime', '475 min unattended'],
        ['Downtime', '0 seconds'],
        ['Mission Resends', '3+ automatic recoveries'],
        ['Context Cap', '~260K soldier recycle']
      ],
      quote: '“Keep-alive belongs to the watchdog; decisions belong to the commander. Mix them and both break.”'
    }
  };

  const reportPanel = $('#report-panel');
  function renderReport(key) {
    const r = REPORTS[key];
    reportPanel.innerHTML =
      '<div>' +
        '<h3>' + r.title + '</h3>' +
        '<p>' + r.body + '</p>' +
        '<ul class="chain-list">' +
          r.chain.map((c, i) => '<li><span class="chain-step">0' + (i + 1) + '</span><span>' + c + '</span></li>').join('') +
        '</ul>' +
      '</div>' +
      '<div class="report-metrics">' +
        '<div>' +
          r.metrics.map(([k, v]) => '<div class="rm-row"><span>' + k + '</span><b>' + v + '</b></div>').join('') +
        '</div>' +
        '<blockquote class="rm-quote">' + r.quote + '</blockquote>' +
      '</div>';
  }
  $$('[data-report]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('[data-report]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
      renderReport(btn.dataset.report);
    });
  });
  renderReport('cascade');

  /* 9. Setup Builder Switcher & Copy Buttons */
  const SETUPS = {
    cli: {
      file: 'terminal — Local Sapper CLI (stdlib-only Python, zero deps)',
      code: [
        '# Install symlink into PATH',
        'bash install.sh',
        '',
        '# Initialize a strictly project-local graph (./.sapper/)',
        'sapper setup --goal "assess http://target" --agents',
        'sapper status',
        '',
        '# Time-budgeted autonomous loop or multi-target round-robin sweep',
        'sapper auto --minutes 20',
        'sapper sweep --root runs --minutes-per 9 --deadline 2026-10-17T20:00:00'
      ].join('\n')
    },
    docker: {
      file: 'terminal — Full 3-Window tmux Docker Legion (Kali + 56 KB entries)',
      code: [
        '# Option A: Build from source',
        'docker build -f docker/Dockerfile.commander -t sapper:latest .',
        '',
        '# Option B: Load pre-built Release v18-champion image (~1.2GB)',
        'docker load < sapper-v18-mixed.tar.gz',
        '',
        '# Run with model gateway & budget env vars (non-root inside container)',
        'docker run --rm -it \\',
        '  -e ANTHROPIC_BASE_URL="https://open.bigmodel.cn/api/anthropic" \\',
        '  -e ANTHROPIC_AUTH_TOKEN="$YOUR_API_KEY" \\',
        '  -e SAPPER_MODEL="glm-5.3-flash[1m]" \\',
        '  -e SAPPER_TOTAL_MINUTES=470 \\',
        '  sapper:latest'
      ].join('\n')
    },
    env: {
      file: 'env — Key Pool Auto-Rotation & Tuning (docker/ENV.md)',
      code: [
        '# Automatic failover on 401 / quota / balance exhaustion',
        "export SAPPER_KEY_POOL='[",
        '  {"base_url":"https://open.bigmodel.cn/api/anthropic","token":"key-1","model":"glm-5.3-flash[1m]"},',
        '  {"base_url":"https://api.moonshot.cn/v1","token":"key-2","model":"kimi-k2.5"}',
        "]'",
        '',
        '# Optional tuning defaults',
        'export SAPPER_MINUTES_PER_CHALLENGE=9   # per-round auto budget',
        'export SAPPER_MAX_STEPS=10              # max reason rounds per cycle',
        'export SAPPER_RETRY_MODEL=3             # 10s / 20s / 40s backoff',
        '# export SAPPER_VERIFY=1                # enable verifier (off by default)'
      ].join('\n')
    },
    nvwabase: {
      file: 'terminal — nvwabase (Scenario-Agnostic Nüwa Foundation)',
      code: [
        '# Use the 3-capability foundation for non-pentest long-horizon work',
        'git clone https://github.com/N1nEmAn/nvwabase',
        'cd nvwabase && bash install.sh',
        '',
        'nvwabase setup --goal "your long-horizon goal" --agents',
        'nvwabase fact "confirmed observation"',
        'nvwabase intent --from f001 "next unit of work"',
        'nvwabase dispatch reason'
      ].join('\n')
    }
  };

  const setupFile = $('#setup-file'), setupCode = $('#setup-code');
  function renderSetup(k) {
    setupFile.textContent = SETUPS[k].file;
    setupCode.textContent = SETUPS[k].code;
  }
  $$('[data-setup]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('[data-setup]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSetup(btn.dataset.setup);
    });
  });
  renderSetup('cli');

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const el = document.getElementById(btn.dataset.copy);
    if (!el) return;
    const orig = btn.dataset.orig || btn.textContent;
    btn.dataset.orig = orig;
    try {
      await navigator.clipboard.writeText(el.innerText || el.textContent);
      btn.classList.add('ok'); btn.textContent = 'Copied';
      setTimeout(() => { btn.classList.remove('ok'); btn.textContent = orig; }, 1500);
    } catch {
      btn.textContent = 'Select & Copy';
      setTimeout(() => { btn.textContent = orig; }, 1500);
    }
  });

  /* 10. Troubleshooting Accordion */
  $$('.acc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.parentElement.classList.toggle('open');
    });
  });

  /* 11. Strict 4-Step Follow Gate Modal (locks on ANY click/touch until all 4 steps complete) */
  const UNLOCK_KEY = 'maxdeg0_sapper_unlocked_v2';
  const STEPS_KEY  = 'maxdeg0_sapper_steps_v2';
  const REQUIRED   = ['x', 'x2', 'yt', 'tg'];
  const LABELS     = { x: 'Follow \u2197', x2: 'Follow \u2197', yt: 'Subscribe \u2197', tg: 'Join \u2197' };

  const fgBackdrop = $('#fg-backdrop');
  const fgCountEl  = $('#fg-count');
  const fgFillEl   = $('#fg-fill');
  const fgLockPill = $('#fg-lock-pill');
  const fgStepEls  = $$('[data-fg-step]');

  let doneSteps = [];
  try {
    const saved = JSON.parse(localStorage.getItem(STEPS_KEY) || '[]');
    if (Array.isArray(saved)) doneSteps = saved.filter(s => REQUIRED.includes(s));
  } catch {}

  function isUnlocked() {
    try {
      if (localStorage.getItem(UNLOCK_KEY) === '1') return true;
    } catch {}
    return REQUIRED.every(k => doneSteps.includes(k));
  }

  function openGateModal() {
    if (!fgBackdrop || isUnlocked()) return;
    fgBackdrop.classList.add('open');
    fgBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fg-locked');
  }

  function closeGateModal() {
    if (!fgBackdrop) return;
    fgBackdrop.classList.remove('open');
    fgBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fg-locked');
  }

  function renderGateModal() {
    const unlocked = isUnlocked();
    const count = unlocked ? REQUIRED.length : doneSteps.length;
    if (fgCountEl) fgCountEl.textContent = count + ' / ' + REQUIRED.length + ' completed';
    if (fgFillEl) fgFillEl.style.width = ((count / REQUIRED.length) * 100) + '%';
    if (fgLockPill) fgLockPill.textContent = unlocked ? 'UNLOCKED' : 'LOCKED';
    if (fgBackdrop) fgBackdrop.classList.toggle('unlocked', unlocked);

    fgStepEls.forEach(el => {
      const k = el.getAttribute('data-fg-step');
      const done = unlocked || doneSteps.includes(k);
      el.classList.toggle('done', done);
      const act = el.querySelector('[data-fg-act]');
      if (act) act.textContent = done ? '\u2713 Done' : (LABELS[k] || 'Open \u2197');
    });
  }

  fgStepEls.forEach(el => {
    el.addEventListener('click', (e) => {
      const k = el.getAttribute('data-fg-step');
      if (doneSteps.includes(k)) {
        e.preventDefault();
        return;
      }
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

  // Capture-phase lock on ANY click, pointerdown, or touchstart outside #fg-modal
  document.addEventListener('click', interceptLockedInteraction, true);
  document.addEventListener('pointerdown', interceptLockedInteraction, true);
  document.addEventListener('touchstart', interceptLockedInteraction, { capture: true, passive: false });

  // Prevent Escape key from dismissing while locked
  document.addEventListener('keydown', (e) => {
    if (!isUnlocked() && fgBackdrop && fgBackdrop.classList.contains('open') && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  renderGateModal();
})();
