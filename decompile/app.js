(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  const samples = [
    {
      asm: [
        ["xor","eax, eax"],
        ["test","rsi, rsi"],
        ["jz",".done"],
        ["movzx","ecx, byte [rdi]"],
        ["xor","eax, ecx"],
        ["inc","rdi"],
        ["dec","rsi"],
        ["jnz",".loop"],
        ["ret",""]
      ],
      labels:{3:".loop",8:".done"},
      c:[
        "unsigned checksum(",
        "  unsigned char *p, unsigned long n) {",
        "  unsigned result = 0;",
        "  while (n != 0) {",
        "    result ^= *p;",
        "    p++;",
        "    n--;",
        "  }",
        "  return result;",
        "}"
      ]
    },
    {
      asm:[
        ["xor","eax, eax"],
        ["cmp","byte [rdi], 0"],
        ["je",".done"],
        ["inc","rax"],
        ["cmp","byte [rdi+rax], 0"],
        ["jne",".loop"],
        ["ret",""]
      ],
      labels:{3:".loop",6:".done"},
      c:[
        "unsigned long length(const char *s) {",
        "  unsigned long n = 0;",
        "  if (s[0] == 0)",
        "    return 0;",
        "  do {",
        "    n++;",
        "  } while (s[n] != 0);",
        "  return n;",
        "}"
      ]
    },
    {
      asm:[
        ["xor","eax, eax"],
        ["cmp","rax, rdx"],
        ["je",".missing"],
        ["cmp","[rdi+rax], sil"],
        ["je",".done"],
        ["inc","rax"],
        ["jmp",".loop"],
        ["mov","rax, -1"]
      ],
      labels:{1:".loop",7:".missing"},
      c:[]
    }
  ];

  // Third example: sum an array of signed 32-bit integers.
  samples[2]={
    asm:[
      ["xor","eax, eax"],
      ["test","esi, esi"],
      ["jle",".done"],
      ["add","eax, [rdi]"],
      ["add","rdi, 4"],
      ["dec","esi"],
      ["jnz",".loop"],
      ["ret",""]
    ],
    labels:{3:".loop",7:".done"},
    c:[
      "int sum(int *values, int count) {",
      "  int total = 0;",
      "  if (count <= 0)",
      "    return 0;",
      "  do {",
      "    total += *values++;",
      "    count--;",
      "  } while (count != 0);",
      "  return total;",
      "}"
    ]
  };
  document.querySelector("#sample-2").textContent="sum()";

  const asm=$("#asm"), pseudo=$("#pseudo"), scan=$("#scan");
  const status=$("#decomp-status"), pause=$("#pause");
  let current=0, step=0, timer=null, paused=reduced, heroVisible=true;
  const glyphs="01ABCDEF#%+";
  let scrambleTimers=[];

  function el(tag, cls, text) {
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(text!==undefined)e.textContent=text;
    return e;
  }

  function restore() {
    scrambleTimers.forEach(clearTimeout);
    scrambleTimers=[];
    $$(".c-line",pseudo).forEach(r=>{
      if(r.dataset.text!==undefined){r.textContent=r.dataset.text;delete r.dataset.text;}
      r.classList.remove("writing");
    });
  }

  function finish() {
    restore();
    $$(".ln",asm).forEach(r=>r.classList.remove("scanning"));
    $$(".c-line",pseudo).forEach(r=>r.classList.remove("pending"));
    scan.style.transform="scaleX(1)";
    status.textContent="Assembly → C pseudocode";
  }

  function load(index) {
    restore();
    current=index;step=0;
    const s=samples[index];
    asm.replaceChildren();pseudo.replaceChildren();
    s.asm.forEach(([op,args],i)=>{
      const row=el("div","ln");
      row.append(el("span","addr",s.labels[i] || ""),el("span","opcode",op),el("span","args",args));
      asm.append(row);
    });
    s.c.forEach(line=>{
      const leading=line.match(/^ */)[0].length;
      const indent=leading>2 ? Math.floor(leading/2) : leading/2;
      const row=el("div","ln c-line",line.trimStart() || "\u00a0");
      // Preserve the original indentation, including aligned continuations.
      row.style.setProperty("--indent",leading/2);
      row.dataset.original=line;
      pseudo.append(row);
    });
    $$(".sample-tabs [role=tab]").forEach((b,i)=>{
      b.setAttribute("aria-selected",String(i===index));
      b.tabIndex=i===index?0:-1;
    });
    $("#decomp-panel").setAttribute("aria-labelledby","sample-"+index);
    if(paused){finish();return;}
    $$(".c-line",pseudo).forEach(r=>r.classList.add("pending"));
    scan.style.transform="scaleX(0)";
    status.textContent="Reading assembly…";
  }

  function writeLine(row) {
    restore();
    const text=row.textContent;
    row.dataset.text=text;
    row.classList.remove("pending");
    row.classList.add("writing");
    for(let f=0;f<=4;f++){
      scrambleTimers.push(setTimeout(()=>{
        if(f===4){row.textContent=text;delete row.dataset.text;row.classList.remove("writing");return;}
        const cut=Math.floor(text.length*f/4);
        row.textContent=text.slice(0,cut)+[...text.slice(cut)].map(ch=>ch===" "?" ":glyphs[Math.floor(Math.random()*glyphs.length)]).join("");
      },f*55));
    }
  }

  function schedule(ms=420) {
    clearTimeout(timer);
    if(paused || !heroVisible || document.hidden || reduced)return;
    timer=setTimeout(tick,ms);
  }

  function tick() {
    const total=Math.max(asm.children.length,pseudo.children.length);
    if(step<total){
      const ai=Math.min(asm.children.length-1,Math.floor(step*asm.children.length/total));
      $$(".ln",asm).forEach((r,i)=>r.classList.toggle("scanning",i===ai));
      if(step<pseudo.children.length)writeLine(pseudo.children[step]);
      step++;
      scan.style.transform="scaleX("+(step/total)+")";
      status.textContent="Decompiling… "+step+"/"+total;
      schedule(320);
    }else if(step===total){
      finish();step++;schedule(4500);
    }else{
      load((current+1)%samples.length);schedule(500);
    }
  }

  function setPaused(value) {
    paused=value;
    pause.textContent=value?"Play":"Pause";
    pause.setAttribute("aria-label",value?"Play animation":"Pause animation");
    clearTimeout(timer);
    if(value)restore();
    schedule();
  }
  function selectSample(i) {
    clearTimeout(timer);
    load(i);
    schedule(450);
  }
  $$(".sample-tabs [role=tab]").forEach((b,i,all)=>{
    b.addEventListener("click",()=>selectSample(i));
    b.addEventListener("keydown",e=>{
      let n=null;
      if(e.key==="ArrowRight")n=(i+1)%all.length;
      if(e.key==="ArrowLeft")n=(i-1+all.length)%all.length;
      if(e.key==="Home")n=0;
      if(e.key==="End")n=all.length-1;
      if(n!==null){e.preventDefault();selectSample(n);all[n].focus();}
    });
  });
  pause.addEventListener("click",()=>{
    if(paused && step>=Math.max(asm.children.length,pseudo.children.length))selectSample(current);
    setPaused(!paused);
  });
  $("#replay").addEventListener("click",()=>{
    if(reduced)return;
    clearTimeout(timer);setPaused(false);selectSample(current);
  });
  if(reduced){pause.hidden=true;$("#replay").hidden=true;}
  load(0);
  if("IntersectionObserver" in window){
    new IntersectionObserver(entries=>{
      heroVisible=entries[0].isIntersecting;
      clearTimeout(timer);schedule();
    }).observe($(".decomp"));
  }
  document.addEventListener("visibilitychange",()=>{clearTimeout(timer);schedule();});
  schedule(650);

  function count(e) {
    const target=Number(e.dataset.n), suffix=e.dataset.suffix;
    const start=performance.now();
    function frame(now){
      const t=Math.min(1,(now-start)/1100);
      e.textContent=Math.round(target*(1-Math.pow(1-t,3))).toLocaleString("en-US")+suffix;
      if(t<1)requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Backend filtering.
  const rows=$$("#backend-table tbody tr");
  let filter="all",expanded=false;
  function applyFilter(animate=false){
    const q=$("#search").value.trim().toLowerCase();
    const matches=rows.filter(r=>(filter==="all"||r.dataset.cat===filter)&&(!q||r.textContent.toLowerCase().includes(q)));
    const limited=!expanded&&filter==="all"&&!q;
    rows.forEach(r=>{r.hidden=true;r.classList.remove("enter");});
    matches.forEach((r,i)=>{
      if(!limited||i<10){
        r.hidden=false;
        if(animate&&!reduced){void r.offsetWidth;r.style.animationDelay=Math.min(i,12)*18+"ms";r.classList.add("enter");}
      }
    });
    $("#empty").hidden=matches.length!==0;
    $("#result-count").textContent=limited&&matches.length>10?"Showing 10 of "+matches.length+" entries":matches.length+" "+(matches.length===1?"entry":"entries");
    const expand=$("#expand");
    expand.hidden=!(filter==="all"&&!q);
    expand.textContent=expanded?"Show fewer entries":"Show all "+rows.length+" entries";
    expand.setAttribute("aria-expanded",String(expanded));
  }
  $$("[data-filter]").forEach(b=>b.addEventListener("click",()=>{
    filter=b.dataset.filter;
    $$("[data-filter]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    applyFilter(true);
  }));
  $("#search").addEventListener("input",()=>applyFilter(false));
  $("#expand").addEventListener("click",()=>{expanded=!expanded;applyFilter(true);});
  applyFilter();

  // Fallback simulation.
  const routes=$$(".route");
  const names=routes.map(r=>$(".route-name",r).textContent);
  let online=[true,false,true,true],mode="fallback",routeTimers=[];
  const demo=$("#route-demo");

  function stopRouteDemo(){
    routeTimers.forEach(clearTimeout);routeTimers=[];
    demo.textContent="Play demonstration";
  }
  function renderRoutes(){
    const picked=online.findIndex(Boolean);
    routes.forEach((r,i)=>{
      const selected=online[i]&&(mode==="consensus"||i===picked);
      r.classList.toggle("selected",selected);
      r.classList.toggle("off",!online[i]);
      r.setAttribute("aria-pressed",String(online[i]));
      r.setAttribute("aria-label",names[i]+": "+(online[i]?"available":"unavailable")+". Toggle availability.");
      $(".route-state",r).textContent=!online[i]?"Unavailable":selected?(mode==="consensus"?"Receives request":"Selected"):"Standby";
    });
    $("#request-call").textContent=mode==="fallback"?"smart_decompile":"hub_consensus_call";
    const available=names.filter((_,i)=>online[i]);
    let msg;
    if(!available.length)msg="No external decompiler is available in this simulation.";
    else if(mode==="consensus")msg="The request goes to "+available.length+" "+(available.length===1?"backend":"backends")+": "+available.join(", ")+".";
    else msg=picked===0?"IDA Pro is available, so it handles the request.":names.slice(0,picked).join(", ")+(picked===1?" is":" are")+" unavailable. "+names[picked]+" handles the request.";
    $("#route-message").textContent=msg;
  }
  function setMode(m){
    mode=m;
    $$("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===m)));
    renderRoutes();
  }
  function startRouteDemo(){
    stopRouteDemo();
    if(reduced)return;
    setMode("fallback");
    demo.textContent="Stop demonstration";
    const states=[
      [true,true,true,true],
      [false,true,true,true],
      [false,false,true,true],
      [false,false,false,true],
      [true,false,true,true]
    ];
    states.forEach((state,i)=>routeTimers.push(setTimeout(()=>{online=state.slice();renderRoutes();},i*1500)));
    routeTimers.push(setTimeout(stopRouteDemo,(states.length-1)*1500+100));
  }
  routes.forEach((r,i)=>r.addEventListener("click",()=>{stopRouteDemo();online[i]=!online[i];renderRoutes();}));
  $$("[data-mode]").forEach(b=>b.addEventListener("click",()=>{stopRouteDemo();setMode(b.dataset.mode);}));
  demo.addEventListener("click",()=>{if(routeTimers.length)stopRouteDemo();else startRouteDemo();});
  if(reduced)demo.hidden=true;
  renderRoutes();

  // Reveals.
  const meshItems=$$("#mesh-log li");
  if("IntersectionObserver" in window&&!reduced){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){entry.target.classList.add("in");observer.unobserve(entry.target);}
      });
    },{threshold:.08});
    $$(".reveal").forEach(e=>observer.observe(e));
    const once=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        if(entry.target.matches(".stats-grid"))$$(".count").forEach(count);
        if(entry.target.matches("#mesh-log")){
          let i=0;
          const run=()=>{
            meshItems.forEach((li,n)=>li.classList.toggle("current",n===i));
            i++;
            if(i<=meshItems.length)setTimeout(run,1000);
          };
          run();
        }
        if(entry.target.matches("#router"))startRouteDemo();
        once.unobserve(entry.target);
      });
    },{threshold:.25});
    [$(".stats-grid"),$("#mesh-log"),$("#router")].forEach(e=>once.observe(e));
  }else $$(".reveal").forEach(e=>e.classList.add("in"));

  // Installation tabs.
  $$("[data-tabs]").forEach(group=>{
    const tabs=$$("[role=tab]",group);
    function activate(t){
      tabs.forEach(x=>{
        const yes=x===t;
        x.setAttribute("aria-selected",String(yes));
        x.tabIndex=yes?0:-1;
        document.getElementById(x.getAttribute("aria-controls")).hidden=!yes;
      });
    }
    tabs.forEach((t,i)=>{
      t.addEventListener("click",()=>activate(t));
      t.addEventListener("keydown",e=>{
        let n=null;
        if(e.key==="ArrowRight")n=(i+1)%tabs.length;
        if(e.key==="ArrowLeft")n=(i-1+tabs.length)%tabs.length;
        if(e.key==="Home")n=0;
        if(e.key==="End")n=tabs.length-1;
        if(n!==null){e.preventDefault();activate(tabs[n]);tabs[n].focus();}
      });
    });
  });

  // Copy commands and prompts.
  $$(".copy").forEach(button=>{
    button.addEventListener("click",async()=>{
      const code=$("pre code",button.closest(".command"));
      let copied=false;
      try{await navigator.clipboard.writeText(code.textContent);copied=true;}
      catch{
        const range=document.createRange();range.selectNodeContents(code);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        try{copied=document.execCommand("copy");}catch{}
      }
      button.textContent=copied?"Copied":"Selected";
      button.classList.toggle("copied",copied);
      $("#copy-status").textContent=copied?"Copied to clipboard.":"Text selected. Copy it manually.";
      clearTimeout(button._timer);
      button._timer=setTimeout(()=>{button.textContent="Copy";button.classList.remove("copied");},1600);
    });
  });
})();
