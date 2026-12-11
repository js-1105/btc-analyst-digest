const PEOPLE=[
 {k:"Cowen",re:/Cowen/i,c:"var(--c-cowen)",ab:"BC"},
 {k:"陳哥",re:/陳哥|Chenge/i,c:"var(--c-chen)",ab:"陳"},
 {k:"提阿非羅",re:/提阿非羅|TiaBTC/i,c:"var(--c-tia)",ab:"提"},
 {k:"CakeBaBa",re:/CakeBaBa|蛋糕/i,c:"var(--c-cake)",ab:"CB"},
 {k:"腦哥",re:/腦哥/,c:"var(--c-nao)",ab:"腦"}];
const who=t=>PEOPLE.find(p=>p.re.test(t||""));
const $=s=>document.querySelector(s)||document.createElement("div"); // 本頁沒有的區塊寫進空殼，不報錯
const txt=n=>(n&&n.textContent||"").trim();
const bust="?v="+Date.now();

function sectionsByH(root,tag){ // 依 h2/h3 切段
  const out=[];let cur=null;
  [...root.children].forEach(n=>{
    if(n.tagName===tag){cur={title:txt(n),nodes:[]};out.push(cur);}
    else if(cur&&n.tagName!=="HR")cur.nodes.push(n);
  });return out;}
const find=(secs,re)=>secs.find(s=>re.test(s.title));
const wrapNodes=nodes=>{const d=document.createElement("div");nodes.forEach(n=>d.appendChild(n.cloneNode(true)));return d;};

function stanceOf(cellHTML){
  const t=cellHTML.replace(/<[^>]+>/g,"");
  const g=(t.match(/🟢/g)||[]).length,r=(t.match(/🔴/g)||[]).length,y=(t.match(/🟡/g)||[]).length;
  const first=t.trim().codePointAt(0);
  let cls="y",lab="中性";
  if(first===0x1F7E2){cls="g";lab="偏多"}else if(first===0x1F534){cls="r";lab="偏空"}else if(first===0x1F7E1){cls="y";lab="觀望"}
  let short=t.replace(/[🟢🟡🔴]/gu,"").trim().split(/[：；;，,（(]/)[0].replace(/[「」*]/g,"").trim();
  if(short.length>16)short=short.slice(0,16)+"…";
  if(short===lab)short="";
  return {cls,lab,short};}

function render(html,meta){
  const root=document.createElement("div");root.innerHTML=html;
  const h1=root.querySelector("h1");
  $("#stamp").textContent="更新於 "+meta.updated+"（台北）";
  document.title=(document.body.dataset.page||"")+"｜比特幣・五位分析師摘要與比照｜"+meta.updated.slice(0,10);
  const H2=sectionsByH(root,"H2");

  // 價格
  const ps=find(H2,/現價/);
  if(ps){
    const rows=[...wrapNodes(ps.nodes).querySelectorAll("tbody tr")];
    $("#prices").innerHTML=rows.map((tr,i)=>{
      const td=[...tr.children].map(txt);
      const name=td[0].replace(/（.*?）/,""), sub=(td[0].match(/（(.*?)）/)||[,""])[1];
      const cmp=td[2]||"";let pc="";
      if(/低/.test(cmp))pc=`<span class="pill dn">▼ ${cmp}</span>`;else if(/高/.test(cmp))pc=`<span class="pill up">▲ ${cmp}</span>`;
      return `<div class="pc ${i===0?"main":""}"><div class="k">${name}${sub?`<br><span style="opacity:.75">${sub}</span>`:""}</div><div class="v">${td[1]}</div>${i===0?`<span class="pill" style="background:rgba(255,255,255,.12);color:#e9e3d8">${(ps.title.match(/（(.*?)）/)||[,""])[1]}</span>`:pc}</div>`;}).join("");
    const p=wrapNodes(ps.nodes).querySelector(":scope > p");if(p)$("#pnote").textContent=txt(p).replace("是我從 Checkonchain 抓的","取自 Checkonchain");
    const nw=wrapNodes(ps.nodes);const h3=nw.querySelector("h3");
    if(h3&&/大事/.test(txt(h3))){const ul=h3.nextElementSibling;if(ul)$("#news").innerHTML=`<div class="news"><b class="t">近期大事</b>${ul.outerHTML}</div>`;}
  }

  // 比照表（先取，以便影片卡顯示立場）
  const cs=find(H2,/比照表/);let stance={};
  if(cs){
    const box=wrapNodes(cs.nodes);const table=box.querySelector("table");
    if(table){
      const heads=[...table.querySelectorAll("thead th")];
      heads.forEach((th,i)=>{if(i===0)return;const p=who(txt(th));th.dataset.col=i;if(p){th.style.setProperty("--c",p.c);th.innerHTML=`<span></span>`+th.innerHTML;}});
      table.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>td.dataset.col=i));
      const core=table.querySelector("tbody tr");
      if(core)[...core.children].forEach((td,i)=>{if(i===0)return;const p=who(txt(heads[i]));if(p)stance[p.k]=stanceOf(td.innerHTML);});
      $("#tbl").appendChild(table);
      const names=heads.slice(1).map(txt);
      $("#focus").innerHTML=`<button class="on" data-i="0">全部</button>`+names.map((n,i)=>`<button data-i="${i+1}">${n}</button>`).join("");
      $("#focus").onclick=e=>{const b=e.target.closest("button");if(!b)return;
        $("#focus").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
        const k=+b.dataset.i;table.querySelectorAll("[data-col]").forEach(c=>{const ci=+c.dataset.col;c.classList.toggle("dim",k>0&&ci>0&&ci!==k);c.classList.toggle("hl",k>0&&ci===k&&c.tagName==="TD");});};
    }
    const H3=sectionsByH(box,"H3");
    const ck=find(H3,/驗證|失效/);
    if(ck){$("#cklist").innerHTML=[...wrapNodes(ck.nodes).querySelectorAll("li")].map(li=>{
      let h=li.innerHTML;const m=h.match(/^\s*(\S+)\s*<strong>(.*?)<\/strong>[：:]?\s*/u);let tag="",cls="t-x";
      if(m){tag=m[2];h=h.slice(m[0].length);const e=m[1];cls=/✅/.test(e)?"t-ok":/❌/.test(e)?"t-no":/⏳/.test(e)?"t-wait":/⚠️/.test(e)?"t-mid":"t-x";}
      return `<div class="ck">${tag?`<span class="tag ${cls}">${tag}</span>`:""}<div>${h}</div></div>`;}).join("");}
    const sm=find(H3,/交集/),df=find(H3,/分歧/);
    if(sm)$("#same").innerHTML="<h3>🤝 交集</h3>"+wrapNodes(sm.nodes).innerHTML;
    if(df)$("#diff").innerHTML="<h3>⚖️ 分歧</h3>"+wrapNodes(df.nodes).innerHTML;
  }

  // 影片卡
  const vs=find(H2,/^影片/);
  if(vs){
    const box=wrapNodes(vs.nodes);const t=box.querySelector("table");
    $("#vsub").textContent=(vs.title.match(/（(.*?)）/)||[,""])[1];
    if(t){const hd=[...t.querySelectorAll("thead th")].map(txt);
      $("#vgrid").innerHTML=[...t.querySelectorAll("tbody tr")].map(tr=>{
        const c=[...tr.children];const p=who(txt(c[0]))||{c:"var(--accent)",ab:"?",k:""};const s=stance[p.k];
        const dl=c.slice(2).map((td,i)=>`<dt>${hd[i+2]||""}</dt><dd>${td.innerHTML}</dd>`).join("");
        return `<article class="vc" style="--c:${p.c}"><div class="who"><span class="av">${p.ab}</span>${c[0].innerHTML}</div>${s?`<span class="stance ${s.cls}">${s.lab}${s.short?"｜"+s.short:""}</span>`:""}<div class="ttl">${c[1].innerHTML}</div><dl>${dl}</dl></article>`;}).join("");
      const ul=box.querySelector("ul");if(ul)$("#vnotes").innerHTML=`<details class="more"><summary>影片收錄說明</summary>${ul.outerHTML}</details>`;}
  }

  // 各自摘要
  const es=find(H2,/各自最新摘要/);
  if(es){const H3=sectionsByH(wrapNodes(es.nodes),"H3");
    $("#acc").innerHTML=H3.map((s,i)=>{const p=who(s.title)||{c:"var(--accent)",ab:"?"};
      const body=wrapNodes(s.nodes);let one="";
      const op=[...body.querySelectorAll("p")].find(x=>/^一句話/.test(txt(x)));
      if(op){one=txt(op).replace(/^一句話[：:]\s*/,"");op.remove();}
      const ttl=s.title.replace(/^\d+\.\s*/,"");
      return `<details style="--c:${p.c}" ${i===0?"open":""}><summary><span class="av">${p.ab}</span><span class="h"><b>${ttl}</b>${one?`<span class="one">${one}</span>`:""}</span><span class="chev">›</span></summary><div class="body">${body.innerHTML}</div></details>`;}).join("");
    const btn=$("#toggleAll");btn.onclick=()=>{const all=[...document.querySelectorAll("#acc details")];const open=!all.every(d=>d.open);all.forEach(d=>d.open=open);btn.textContent=open?"全部收合":"全部展開";};
  }

  // 圖
  $("#csub").textContent=meta.charts.length?("重畫於 "+meta.charts[0].date):"";
  $("#chartlist").innerHTML=meta.charts.map(c=>`<figure class="chart" style="margin:0"><div class="cap"><h3>${c.title}</h3><p>${c.caption||""}</p></div><div class="img"><img loading="lazy" src="${c.file}${bust}" alt="${c.title}"></div></figure>`).join("");
  document.querySelectorAll(".chart .img img").forEach(im=>im.onload=()=>{if(im.naturalHeight/im.naturalWidth*im.parentNode.clientWidth>760)im.parentNode.classList.add("tall");});
  $("#chartlist").onclick=e=>{const im=e.target.closest(".img");if(!im)return;const lb=$("#lb");lb.querySelector("img").src=im.querySelector("img").src;lb.classList.add("on");};
  $("#lb").onclick=()=>$("#lb").classList.remove("on");
  document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#lb").classList.remove("on");});
  $("#foot").innerHTML=`摘要整理自各分析師公開的 YouTube 影片，每日中午自動檢查新片並更新；不構成投資建議。<br>資料更新 ${meta.updated}　網頁產生 ${meta.built}`;

}

Promise.all([fetch("data/meta.json"+bust).then(r=>r.json()),fetch("data/summary.html"+bust).then(r=>r.text())])
 .then(([m,h])=>render(h,m))
 .catch(e=>{$("main").insertAdjacentHTML("afterbegin",`<div class="err" style="grid-column:1/-1">資料載入失敗：${e.message}</div>`);console.error(e);});

// 手機上導覽列放不下時，把目前這頁的標籤捲到看得見的位置
(()=>{const a=document.querySelector("nav.tabs a.on");if(a){const w=a.parentNode;w.scrollLeft=a.offsetLeft-(w.clientWidth-a.offsetWidth)/2;}})();
