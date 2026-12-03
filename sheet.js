/* =====================================================================
   답안지 연습 — 책(WOD)과 같은 세트를 펜슬로 쓰고 끝에 자가채점
   - 유형·등급 시간(초/문제, S·A·B·C)은 교재 등급표 비례환산 (원래 앱의 값)
   - 시계는 숨기고 "끝"을 누른 뒤에만 보여줌. 칸마다 첫 획 시각을 기록해 문제별 시간을 계산
   - 의존: 메인 스크립트의 app/go/db/save/saveSession/fmt/toast/frac/dec
   ===================================================================== */
const CR=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const cpick=a=>a[Math.floor(Math.random()*a.length)];
const cshuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const sq=(text,answer)=>({text,answer});
function sAdd2(){const a=CR(10,99),b=CR(10,99);return sq(`${a} + ${b} =`,a+b);}
function sSub2(){let a=CR(10,99),b=CR(10,99);if(b>a)[a,b]=[b,a];return sq(`${a} − ${b} =`,a-b);}
function sAddSub2(kind){return (kind===undefined?Math.random()<.5:kind===0)?sAdd2():sSub2();}
function sAdd4(){const a=CR(1000,9999),b=CR(1000,9999);return sq(`${a} + ${b} =`,a+b);}
function sSub4(){let a=CR(1000,9999),b=CR(1000,9999);if(b>a)[a,b]=[b,a];return sq(`${a} − ${b} =`,a-b);}
/* kind: 0=덧셈 1=뺄셈 (세트 안에서 반반 섞어 배치). 없으면 무작위 */
function sAddSub4(kind){return (kind===undefined?Math.random()<.5:kind===0)?sAdd4():sSub4();}
function sMultiAdd(){const n=[0,0,0,0,0].map(()=>CR(10,99));return {text:n.join('+')+' =',answer:n.reduce((x,y)=>x+y,0),html:multiAddHtml(n)};} // 두 줄 표시
function sMul2x1(){const a=CR(11,99),b=CR(2,9);return sq(`${a} × ${b} =`,a*b);}
function sMul3x1(){const a=CR(100,999),b=CR(2,9);return sq(`${a} × ${b} =`,a*b);}
function sMul4x1(){const a=CR(1000,9999),b=CR(2,9);return sq(`${a} × ${b} =`,a*b);}
function sMulX5(){const b=cpick([5,15,25]);const x=CR(24,196)*cpick([5,10,15,20]);return sq(`${x} × ${b} =`,x*b);}
function sMul1019(){const a=CR(11,29),b=CR(11,29);return sq(`${a} × ${b} =`,a*b);}
function sMul11(){if(Math.random()<.5){const a=CR(11,99);return sq(`${a} × 11 =`,a*11);}const t=CR(1,9),o=CR(1,9);const a=t*10+o,b=t*10+(10-o);return sq(`${a} × ${b} =`,a*b);}
function sMul2x2(){const a=CR(11,99),b=CR(11,99);return sq(`${a} × ${b} =`,a*b);}
/* 비교 유형: 답(< 또는 >)을 두 식 사이의 칸에 쓴다 → left/right 를 따로 둔다 */
function sFrac(){const p=fFracCmp();return {left:frac(p.left.n,p.left.d),right:frac(p.right.n,p.right.d),text:`${p.left.n}/${p.left.d} □ ${p.right.n}/${p.right.d}`,answer:p.answer,cmp:true};}
function sMulCmp(){const p=fMulCmp();return {left:`<span class="sh-small">${dec(p.left.a)}×${dec(p.left.b)}</span>`,right:`<span class="sh-small">${dec(p.right.c)}×${dec(p.right.d)}</span>`,text:`${p.left.a}×${p.left.b} □ ${p.right.c}×${p.right.d}`,answer:p.answer,cmp:true};}

const SHEET_TYPES=[
  {id:'addsub2',part:1,name:'두 자리 덧셈·뺄셈',ex:'36 + 55 / 53 − 31',gen:sAddSub2,mix:true,sec:[1.75,2,2.25,2.5]},
  // 덧셈(3.75/4.4/5/5.6)과 뺄셈(5.6/6.25/6.9/7.5) 기준의 평균. 세트는 덧셈·뺄셈 반반
  {id:'addsub4',part:1,name:'네 자리 덧셈·뺄셈',ex:'3666 + 2768 / 7851 − 3399',gen:sAddSub4,mix:true,sec:[4.7,5.3,5.95,6.55]},
  {id:'multiadd',part:1,name:'여러 수 덧셈',ex:'41+35+29+33+31',gen:sMultiAdd,sec:[7.5,8.3,9.2,10]},
  {id:'mul2x1',part:1,name:'두 자리 × 한 자리',ex:'98 × 6',gen:sMul2x1,sec:[1.75,2,2.25,2.5]},
  {id:'mul3x1',part:1,name:'세 자리 × 한 자리',ex:'381 × 7',gen:sMul3x1,sec:[9,10,11,12]},
  {id:'mul4x1',part:1,name:'네 자리 × 한 자리',ex:'4084 × 4',gen:sMul4x1,sec:[21,24,27,30]},
  {id:'mulx5',part:1,name:'×5·15·25 (단위깨기)',ex:'315 × 15',gen:sMulX5,sec:[4,4.5,5,5.5]},
  {id:'mul1019',part:1,name:'10·20단 곱셈',ex:'14 × 15',gen:sMul1019,sec:[2,2.25,2.5,2.75]},
  {id:'mul11',part:1,name:'11단·십등일합',ex:'26 × 11 / 27 × 23',gen:sMul11,sec:[2,2.25,2.5,2.75]},
  {id:'mul2x2',part:1,name:'두 자리 × 두 자리',ex:'94 × 35',gen:sMul2x2,sec:[10.5,12,13.5,15]},
  {id:'fraccmp',part:2,name:'분수 비교',ex:'33/46 □ 41/46',gen:sFrac,sec:[7,10,12,15]},
  {id:'mulcmp',part:2,name:'곱셈 비교',ex:'7300×30.8 □ 8600×25.4',gen:sMulCmp,sec:[10,13,16,20]},
];
const SHEET_ALIAS={add4:'addsub4',sub4:'addsub4'}; // 예전 기록의 유형 id
const SHEET_TYPE=id=>SHEET_TYPES.find(t=>t.id===(SHEET_ALIAS[id]||id));
const gradeBySec=(secArr,count,elapsed)=>{const th=secArr.map(s=>s*count);return elapsed<=th[0]?'S':elapsed<=th[1]?'A':elapsed<=th[2]?'B':elapsed<=th[3]?'C':'D';};

/* ---------- 메뉴 ---------- */
function screenSheetMenu(){
  S.sh=S.sh||{count:20,type:'addsub2'};S.sh.count=20; // 세트는 20문제 고정(책과 같은 2열×10)
  const rc=reviewCounts();
  const card=t=>{const bp=bestPerProblem(t.id);const st=(db().records[t.id]||[]).filter(r=>r.mode==='sheet'&&!r.review);const sCount=st.filter(r=>r.grade==='S').length;
    return `<button class="btn ccard" data-id="${t.id}" style="border-left-color:${t.part===1?'var(--blue)':'var(--yellow)'};padding:12px 14px">
      <div class="body"><div class="t">${t.name}</div><div class="d">${dec(t.ex)} · S ${dec((t.sec[0]*S.sh.count).toFixed(0))}초/${S.sh.count}문제${st.length?` · 세트 ${st.length}회${sCount?` (S ${sCount}회)`:''}`:''}${bp?` · 최고 ${dec(bp.toFixed(1))}초/문제`:''}${rc[t.id]?` · <span style="color:var(--orange)">복습 ${rc[t.id]}</span>`:''}</div></div>
    </button>`;};
  const rvTypes=SHEET_TYPES.filter(t=>rc[t.id]);
  app().innerHTML=`
    <button class="back" id="bk">‹ 홈</button>
    <h1>📝 답안지 연습</h1><div class="sub">책 세트 그대로 펜슬로 쓰고, 끝에 직접 채점</div>
    <div class="card">
      <div class="hint" style="margin-top:0">한 세트 20문제(2열×10). 시작을 누르면 문제가 나타나고 시계가 돌아요(화면에는 안 보임). 마지막 문제 아래 "끝"을 펜으로 치면 멈추고 정답이 나타납니다. 틀린 칸만 톡 쳐서 표시하세요.</div>
    </div>
    <div class="card"><div class="sec-title" style="margin-top:0">🔁 복습 · 패턴 보기</div>
      ${rvTypes.length?`<div>${rvTypes.map(t=>`<button class="chip rvchip" data-rv="${t.id}">${t.name} <b>${rc[t.id]}</b></button>`).join('')}</div>
      <div class="hint">틀렸거나 느렸던(S×${SLOW_K}) 문제가 유형별로 모여요. 눌러서 패턴별 집계를 보고 복습 세트를 만드세요.</div>`
      :`<div class="muted">아직 모인 문제가 없어요. 세트를 풀면 틀리거나 느렸던 문제가 유형별로 쌓이고, 받아내림·올림·×7·8·9 같은 패턴별로 집계돼요.</div>
      <div>${SHEET_TYPES.map(t=>`<button class="chip rvchip" data-rv="${t.id}" style="opacity:.7">${t.name}</button>`).join('')}</div>`}
    </div>
    <div class="sec-title">PART 01 · 사칙연산</div>${SHEET_TYPES.filter(t=>t.part===1).map(card).join('')}
    <div class="sec-title">PART 02 · 분수·곱셈 비교 (답 칸에 &lt; 또는 &gt;)</div>${SHEET_TYPES.filter(t=>t.part===2).map(card).join('')}
  `;
  document.getElementById('bk').onclick=()=>go(screenHome);
  app().querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{S.sh.type=b.dataset.id;go(()=>screenSheet(b.dataset.id,S.sh.count));});
  app().querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>go(()=>screenSheetReview(b.dataset.rv)));
}

/* ---------- 답안지 ---------- */
function screenSheet(typeId,count,opts){
  const t=SHEET_TYPE(typeId);opts=opts||{};
  const kinds=t.mix?cshuffle(Array.from({length:count},(_,i)=>i%2)):null;
  let probs=opts.probs&&opts.probs.length?opts.probs.slice(0,count):null;
  if(!probs){probs=[];for(let i=0;i<count;i++)probs.push(t.gen(kinds?kinds[i]:undefined));}
  count=probs.length;
  const st={typeId,count,probs,review:!!opts.probs,started:false,start:0,end:0,first:Array(count).fill(null),strokes:Array(count).fill(0),wrong:Array(count).fill(false),tl:[],phase:'ready'}; // tl: 획 타임라인 {row,t0,t1}
  S.sheet=st;
  const cols=count>=20?2:1;const rows=Math.ceil(count/cols);
  app().innerHTML=`
    <div class="prog" style="position:relative;z-index:3"><span>${t.name} · ${st.review?'복습 ':''}${count}문제</span><span class="sub" style="margin:0">S ${dec((t.sec[0]*count).toFixed(0))}초</span>
      <span style="display:flex;gap:14px;align-items:center"><button class="sh-undo" id="sh-undo" title="마지막 획 지우기" style="display:none">↶ 지우기</button><button class="back" id="quit" style="padding:0;font-size:14px">나가기</button></span></div>
    <button class="btn primary big center" id="sh-start" style="margin-top:6px">시작 ▶</button>
    <div class="sh-wrap" id="sh-wrap">
    <div class="sh-grid cols${cols} t-${typeId}" id="sh-grid" style="grid-template-rows:repeat(${rows},auto)">
      ${probs.map((p,i)=>p.cmp
        ?`<div class="sh-row cmp" data-i="${i}"><span class="sh-n">${i+1}</span><span class="sh-q cl" id="q${i}L"><span class="ph">· ·</span></span><div class="sh-box mid"><div class="sh-ans"></div></div><span class="sh-q cr" id="q${i}R"><span class="ph">· ·</span></span></div>`
        :`<div class="sh-row" data-i="${i}"><span class="sh-n">${i+1}</span><span class="sh-q" id="q${i}"><span class="ph">·  ·  ·</span></span><div class="sh-box"><div class="sh-ans"></div></div><span class="sh-a"></span></div>`).join('')}
    </div>
    <canvas id="sh-ink"></canvas><canvas id="sh-ink2"></canvas>
    </div>
    <button class="btn big center" id="sh-end" disabled style="opacity:.4">끝 ■</button>
    <div class="row" id="sh-after" style="display:none"><button class="btn primary center" id="sh-confirm">채점 확정 ✔</button><button class="btn center" id="sh-again">다시 ↻</button></div>
    <div class="hint" id="sh-hint" style="text-align:center">시작을 누르면 문제가 보입니다</div>
  `;
  document.getElementById('quit').onclick=()=>{if(st.phase!=='solving'||confirm('푸는 중인 세트를 버릴까요?'))go(screenSheetMenu);};
  document.getElementById('sh-start').onclick=()=>{
    st.started=true;st.start=performance.now();st.phase='solving';
    probs.forEach((p,i)=>{
      if(p.cmp){document.getElementById('q'+i+'L').innerHTML=p.left;document.getElementById('q'+i+'R').innerHTML=p.right;return;}
      const q=document.getElementById('q'+i);q.innerHTML=p.html||p.text.replace(/ /g,'\u2009');if(!p.html&&p.text.length>14)q.classList.add('long');}); // 표시용 공백은 얇은 공백
    document.getElementById('sh-start').style.display='none';
    const e=document.getElementById('sh-end');e.disabled=false;e.style.opacity='1';e.classList.add('primary');
    document.getElementById('sh-hint').textContent='다 풀면 "끝"을 펜으로 톡';
    document.getElementById('sh-wrap').classList.add('solving');
    document.getElementById('sh-undo').style.display='';
    fitSheetRows(st); // 화면 세로 여유가 있으면 줄·칸을 키워 채움 (필기 면을 만들기 전에)
    setupInk(st);
  };
  document.getElementById('sh-end').onpointerdown=ev=>{ev.preventDefault();if(st.phase!=='solving')return;st.end=performance.now();st.phase='grading';enterGrading(st);};
  document.getElementById('sh-again').onclick=()=>go(()=>st.review?screenSheet(typeId,count,{probs:buildReviewSet(typeId,count)}):screenSheet(typeId,count));
  document.getElementById('sh-confirm').onclick=()=>finishSheet(st);
}
/* 아이패드처럼 세로 여유가 남으면 줄 높이와 답 칸 높이를 키워 화면을 채운다. 한 줄당 최대 +28px */
function fitSheetRows(st){
  const hint=document.getElementById('sh-hint'),grid=document.getElementById('sh-grid');if(!hint||!grid)return;
  const rows=[...grid.querySelectorAll('.sh-row')];if(!rows.length)return;
  const r0=rows[0];const z=(r0.getBoundingClientRect().width/r0.offsetWidth)||1; // body zoom 보정(뷰포트px → 레이아웃px)
  const spare=(window.innerHeight-hint.getBoundingClientRect().bottom)/z-10;
  if(spare<8)return;
  const perCol=Math.ceil(rows.length/(grid.classList.contains('cols2')&&getComputedStyle(grid).gridTemplateColumns.split(' ').length>1?2:1));
  const add=Math.min(Math.floor(spare/perCol),28);if(add<2)return;
  const boxes=[...grid.querySelectorAll('.sh-box')];
  const rh=rows.map(r=>r.offsetHeight),bh=boxes.map(b=>b.offsetHeight); // 먼저 다 읽고(같은 격자 행끼리 높이를 공유하므로) 나중에 쓴다
  rows.forEach((r,i)=>r.style.minHeight=(rh[i]+add)+'px');
  boxes.forEach((b,i)=>b.style.height=(bh[i]+add)+'px');
}
/* 답안지 전체를 덮는 필기 면. 종이처럼 아무 데나 쓰고, 첫 획이 어느 문제 줄 위에서 시작됐는지로 시간을 잰다.
   - 캔버스는 답안지보다 사방으로 조금 크게 잡아, 칸 가장자리 바깥에서 시작한 획도 받는다
   - 포인터별 추적: 손바닥(touch)과 펜(pen)이 섞여도 펜 획에 손바닥 좌표가 끼어들지 않음
   - 압력에 따라 점마다 굵기 변화, 합쳐진(coalesced) 좌표 모두 사용, 예측(predicted) 좌표는 겉면 캔버스에 미리 그려 지연감 완화
   - 펜이 감지된 기기에서는 푸는 동안 손가락 스크롤을 막아, 손바닥으로 화면이 밀리며 펜 입력이 취소(pointercancel)되는 것을 방지 */
const INK_PAD={x:14,y:26};
function setupInk(st){
  const wrap=document.getElementById('sh-wrap'),c=document.getElementById('sh-ink'),c2=document.getElementById('sh-ink2');
  const dpr=Math.min(window.devicePixelRatio||1,3);
  const W=wrap.clientWidth+INK_PAD.x*2,H=wrap.clientHeight+INK_PAD.y*2;
  for(const cv of [c,c2]){cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';cv.style.left=-INK_PAD.x+'px';cv.style.top=-INK_PAD.y+'px';}
  const ctx=c.getContext('2d',{desynchronized:true})||c.getContext('2d');ctx.scale(dpr,dpr);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.fillStyle='#fff';
  const ctx2=c2.getContext('2d',{desynchronized:true})||c2.getContext('2d');ctx2.scale(dpr,dpr);ctx2.lineCap='round';ctx2.lineJoin='round';ctx2.strokeStyle='rgba(255,255,255,.85)';
  const cr=c.getBoundingClientRect();const k0=W/cr.width;
  // 줄 영역(캔버스 기준 좌표) 캐시 → 히트테스트
  const rows=[...wrap.querySelectorAll('.sh-row')].map(r=>{const b=r.getBoundingClientRect();return {i:+r.dataset.i,x:(b.left-cr.left)*k0,y:(b.top-cr.top)*k0,w:b.width*k0,h:b.height*k0};});
  const hit=(x,y)=>{let best=null,bd=1e9;for(const r of rows){const inside=x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;if(inside)return r.i;const dx=x<r.x?r.x-x:x>r.x+r.w?x-r.x-r.w:0,dy=y<r.y?r.y-y:y>r.y+r.h?y-r.y-r.h:0;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=r.i;}}return best;};
  let rect=cr;const pos=e=>{const k=W/rect.width;return [(e.clientX-rect.left)*k,(e.clientY-rect.top)*k];};
  st.ink={strokes:[],cur:null};
  const penSeen=()=>S.penSeen||localStorage.getItem('psatcalc_pen')==='1';
  const allow=e=>{if(e.pointerType==='pen'){if(!S.penSeen){S.penSeen=true;try{localStorage.setItem('psatcalc_pen','1')}catch(_){}}if(st.phase==='solving')document.documentElement.style.touchAction='none';return true;}
    if(e.pointerType==='touch'){if(S.pr&&S.pr.pen)return false;if(penSeen())return false;return true;} return true;};
  const wOf=(e,prev)=>{let w=e.pointerType==='pen'?1.7+3.0*Math.min(1,(e.pressure||0.4)*1.25):2.8;if(prev!=null)w=prev*0.6+w*0.4;return w;};
  const seg=(g,a,b,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();};
  const dot=(g,p,w)=>{g.beginPath();g.arc(p[0],p[1],w/2,0,Math.PI*2);g.fill();};
  let predBox=null;const clearPred=()=>{if(predBox){ctx2.clearRect(predBox[0]-6,predBox[1]-6,predBox[2]-predBox[0]+12,predBox[3]-predBox[1]+12);predBox=null;}};
  const redraw=()=>{ctx.clearRect(0,0,W,H);for(const s of st.ink.strokes){dot(ctx,s.pts[0],s.pts[0][2]);for(let k=1;k<s.pts.length;k++)seg(ctx,s.pts[k-1],s.pts[k],s.pts[k][2]);}};
  // 그리던 획을 마무리(저장). 펜을 뗄 때 pointerup이 안 오는 경우(길게 누르고 있다가 뗄 때 등)에도 다음 획이 막히지 않게 여러 경로에서 호출
  const finish=()=>{const s=st.ink.cur;if(!s)return;clearPred();if(s.pts.length){st.ink.strokes.push(s);st.tl.push({row:s.row,t0:s.t0,t1:performance.now()});}st.ink.cur=null;};
  const discard=()=>{const s=st.ink.cur;if(!s)return;clearPred();st.ink.cur=null;if(s.row!==null)st.strokes[s.row]=Math.max(0,st.strokes[s.row]-1);redraw();};
  c.onpointerdown=e=>{if(st.phase!=='solving'||!allow(e))return;e.preventDefault();
    rect=c.getBoundingClientRect();
    const cur=st.ink.cur;
    if(cur){ // 아직 "그리는 중"으로 남아 있는 획이 있을 때
      if(e.pointerType==='pen'){cur.type==='pen'?finish():discard();} // 펜: 이전 펜 획은 저장(떼는 이벤트를 놓친 것), 손가락 획은 손바닥이므로 버림
      else if(cur.type==='pen')return; // 손가락이 펜 획에 끼어들면 무시
      else finish();}
    try{c.setPointerCapture(e.pointerId);}catch(_){}
    const p=pos(e);const i=hit(p[0],p[1]);
    if(i!==null){if(st.first[i]===null)st.first[i]=performance.now();st.strokes[i]++;}
    const w=wOf(e);p.push(w);
    st.ink.cur={id:e.pointerId,type:e.pointerType,row:i,pts:[p],t0:performance.now()};dot(ctx,p,w);};
  c.onpointermove=e=>{const s=st.ink.cur;if(!s||e.pointerId!==s.id)return;e.preventDefault();
    if(e.pointerType==='pen'&&e.buttons===0){finish();return;} // 펜이 떠서 공중(호버)에서 움직이는 중 → 획 종료
    let evs=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!evs||!evs.length)evs=[e];
    clearPred();
    for(const ev of evs){const p=pos(ev);let last=s.pts[s.pts.length-1];if(Math.hypot(p[0]-last[0],p[1]-last[1])<0.5)continue;p.push(wOf(ev,last[2]));seg(ctx,last,p,p[2]);s.pts.push(p);}
    // 예측 좌표(있으면)를 겉면에 미리 그려 펜 끝을 따라오는 느낌을 줄인다
    const pr=e.getPredictedEvents?e.getPredictedEvents():null;
    if(pr&&pr.length){let last=s.pts[s.pts.length-1];const w=last[2];let x0=last[0],y0=last[1],x1=x0,y1=y0;
      for(const ev of pr.slice(0,3)){const p=pos(ev);seg(ctx2,last,p,w);x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);last=p;}
      predBox=[x0-w,y0-w,x1+w,y1+w];}};
  const endStroke=e=>{const s=st.ink.cur;if(!s||e.pointerId!==s.id)return;finish();};
  c.onpointerup=endStroke;c.onpointercancel=endStroke;c.onlostpointercapture=endStroke;
  c.oncontextmenu=e=>e.preventDefault(); // 길게 누를 때 뜨는 메뉴/선택 차단
  // 캔버스 밖에서 펜을 떼거나 취소돼도 획을 마무리
  const docEnd=e=>{if(!document.body.contains(c)){document.removeEventListener('pointerup',docEnd,true);document.removeEventListener('pointercancel',docEnd,true);return;}endStroke(e);};
  document.addEventListener('pointerup',docEnd,true);document.addEventListener('pointercancel',docEnd,true);
  document.getElementById('sh-undo').onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(st.phase!=='solving')return;const s=st.ink.strokes.pop();if(!s)return;if(s.row!==null){st.strokes[s.row]=Math.max(0,st.strokes[s.row]-1);}redraw();};
  st.ink.redraw=redraw;
  // 펜 기기: 푸는 동안 손가락(손바닥) 스크롤 차단. 화면을 떠나면 스스로 해제
  // 손바닥+펜 = 접점 둘 → iOS가 핀치로 해석해 화면이 축소되는 것(글자가 작아져 보임)도 막는다:
  //   touchmove 취소 + 두 점 이상 touchstart 취소 + Safari gesturestart 취소 + html touch-action:none
  const offs=[];const on=(t,ev,fn,opt)=>{t.addEventListener(ev,fn,opt);offs.push(()=>t.removeEventListener(ev,fn,opt));};
  const gone=()=>!document.body.contains(c);
  const guard=fn=>ev=>{if(gone()){cleanup();return;}if(st.phase==='solving'&&penSeen()&&ev.cancelable)fn(ev);};
  on(document,'touchmove',guard(ev=>ev.preventDefault()),{passive:false});
  on(document,'touchstart',guard(ev=>{if(ev.touches&&ev.touches.length>1)ev.preventDefault();}),{passive:false});
  on(document,'gesturestart',guard(ev=>ev.preventDefault()),{passive:false});
  on(document,'gesturechange',guard(ev=>ev.preventDefault()),{passive:false});
  const prevTA=document.documentElement.style.touchAction;
  if(penSeen())document.documentElement.style.touchAction='none';
  const cleanup=()=>{offs.splice(0).forEach(f=>f());document.documentElement.style.touchAction=prevTA;document.body.classList.remove('inking');};
  document.body.classList.add('inking');
  const obs=new MutationObserver(()=>{if(gone()){cleanup();obs.disconnect();}});obs.observe(app(),{childList:true});
  st.ink.stop=()=>{finish();cleanup();document.removeEventListener('pointerup',docEnd,true);document.removeEventListener('pointercancel',docEnd,true);};
}
function enterGrading(st){
  const e=document.getElementById('sh-end');e.style.display='none';
  document.getElementById('sh-wrap').classList.add('grading'); // 필기 면은 보이되 터치는 줄로 통과
  if(st.ink&&st.ink.stop)st.ink.stop();
  document.getElementById('sh-undo').style.display='none';
  document.getElementById('sh-after').style.display='';
  document.getElementById('sh-hint').innerHTML=`걸린 시간 <b>${fmt(st.end-st.start)}</b> · 틀린 칸을 톡 쳐서 표시한 뒤 "채점 확정"`;
  app().querySelectorAll('.sh-row').forEach(row=>{
    const i=+row.dataset.i,p=st.probs[i];
    // 정답은 필기 위가 아니라 문제 글자 아래(일반) / 가운데 칸 아래쪽(비교)에 표시. 비교는 큰 쪽 식을 초록으로
    if(p.cmp){row.querySelector('.sh-ans').textContent=p.answer;row.querySelector(p.answer==='>'?'.sh-q.cl':'.sh-q.cr').classList.add('win');}
    else row.querySelector('.sh-a').textContent='= '+String(p.answer);
    if(st.strokes[i]===0){st.wrong[i]=true;row.classList.add('bad','none');} // 'wrong'은 기록실 카드 클래스와 겹쳐 쓰지 않음
    row.onclick=()=>{st.wrong[i]=!st.wrong[i];row.classList.toggle('bad',st.wrong[i]);};
  });
}
function finishSheet(st){
  const t=SHEET_TYPE(st.typeId);
  const elapsed=(st.end-st.start)/1000;
  const correct=st.wrong.filter(w=>!w).length;
  // 문제별 시간: 푼 순서(첫 획 시각)대로, "앞 문제의 마지막 획이 끝난 시점 → 이 문제의 마지막 획이 끝난 시점".
  // 이렇게 해야 문제를 읽고 생각하는 시간이 그 문제에 붙는다 (첫 획끼리 끊으면 1번에 2번 생각 시간까지 얹힘)
  const order=st.first.map((ts,i)=>({i,ts})).filter(x=>x.ts!==null).sort((a,b)=>a.ts-b.ts);
  const per=Array(st.count).fill(null);
  let prevB=st.start;
  order.forEach((x,k)=>{
    const nextF=k+1<order.length?order[k+1].ts:Infinity;
    let b=null;for(const sg of st.tl){if(sg.row===x.i&&sg.t1<=nextF&&(b===null||sg.t1>b))b=sg.t1;} // 다음 문제로 넘어가기 전 마지막 획 종료
    if(b===null||b<prevB)b=k+1<order.length?nextF:st.end;
    per[x.i]=(b-prevB)/1000;prevB=b;
  });
  const g=gradeBySec(t.sec,st.count,elapsed);
  const rec={date:today(),ts:Date.now(),sec:Math.round(elapsed*10)/10,total:st.count,correct,grade:g,partial:false,mode:'sheet',per:per.map(v=>v===null?null:Math.round(v*10)/10),
    items:st.probs.map((p,i)=>({q:p.text,a:p.answer,s:per[i]===null?null:Math.round(per[i]*10)/10,w:st.wrong[i]?1:0}))}; // 패턴 집계용 문제별 항목
  if(st.review)rec.review=true; // 복습 세트: 최고 기록·S 횟수 집계에서 제외
  const prevBest=bestPerProblem(st.typeId);
  saveSession(st.typeId,rec);
  const isPB=!st.review&&correct===st.count&&(prevBest===null||elapsed/st.count<prevBest);
  addToReview(st,per); // 틀리거나 느린 문제를 복습 통에
  screenSheetResult(st,rec,g,isPB,prevBest,per);
}
function screenSheetResult(st,rec,g,isPB,prevBest,per){
  const t=SHEET_TYPE(st.typeId);const th=t.sec.map(s=>s*st.count);
  const maxv=Math.max(...per.filter(v=>v!==null),1);
  const avg=rec.sec/st.count;
  app().innerHTML=`
    <button class="back" id="bk">‹ 답안지 연습</button>
    <h1>${t.name} · ${st.count}문제</h1>
    <div class="grade g${g}">${g}</div>
    ${isPB?`<div style="text-align:center;margin-bottom:12px"><span class="pb-tag">🎉 신기록! ${prevBest?dec(prevBest.toFixed(1))+'→':''}${dec(avg.toFixed(1))}초/문제</span></div>`:''}
    <div class="grid3">
      <div class="stat y"><div class="n">${fmt(rec.sec*1000)}</div><div class="l">걸린 시간</div></div>
      <div class="stat b"><div class="n">${rec.correct}/${rec.total}</div><div class="l">정답</div></div>
      <div class="stat p"><div class="n">${dec(avg.toFixed(1))}<span style="font-size:13px">초</span></div><div class="l">문제당</div></div>
    </div>
    <div class="hint" style="text-align:center">기준 S ${dec(th[0].toFixed(0))}초 · A ${dec(th[1].toFixed(0))}초 · B ${dec(th[2].toFixed(0))}초 · C ${dec(th[3].toFixed(0))}초${g!=='S'?` · S까지 <b style="color:var(--yellow)">${dec((rec.sec-th[0]).toFixed(1))}초</b> 더`:''}</div>
    <div class="sec-title">문제별 시간 ${st.review?'<span style="color:var(--sub);font-weight:400">(📌 모은 문제 · 나머지는 같은 패턴 새 문제)</span>':''}</div>
    <div class="card">${st.probs.map((p,i)=>{const v=per[i];const slow=v!==null&&v>t.sec[0]*SLOW_K;return `
      <div class="bar" style="margin:4px 0"><span class="lb" style="width:auto;min-width:120px;font-weight:600;${st.wrong[i]?'color:var(--red)':''}">${i+1}. ${p.src==='pool'?'📌':''}${p.text}${st.wrong[i]?' ✕':''}</span>
      <div class="tr"><div style="width:${v===null?0:Math.round(v/maxv*100)}%;background:${slow?'var(--red)':st.wrong[i]?'var(--orange)':'var(--green)'}"></div></div>
      <span class="nn" style="width:52px">${v===null?'-':dec(v.toFixed(1))+'초'}</span></div>`;}).join('')}
      <div class="hint">빨간 막대: 느림 (S ${dec(t.sec[0])}초/문제의 ${SLOW_K}배 = ${dec((t.sec[0]*SLOW_K).toFixed(1))}초 초과) · 주황 막대: 빠르지만 틀림 · ✕: 틀림. ${(()=>{const n=st.probs.filter((p,i)=>st.wrong[i]||(per[i]!==null&&per[i]>t.sec[0]*SLOW_K)).length;return n?`이번 세트에서 <b>${n}문제</b>가 복습에 모였어요.`:'이번 세트는 복습에 모인 문제가 없어요.';})()}</div>
    </div>
    <button class="btn center" id="rv">🔁 복습 · 패턴 보기 (${reviewPool(st.typeId).length})</button>
    <button class="btn primary big center" id="again">같은 유형 한 세트 더 ↻</button>
    <button class="btn big center" id="menu">다른 유형</button>
    <button class="btn center" id="home">홈으로</button>
  `;
  document.getElementById('bk').onclick=()=>go(screenSheetMenu);
  document.getElementById('menu').onclick=()=>go(screenSheetMenu);
  document.getElementById('home').onclick=()=>go(screenHome);
  document.getElementById('again').onclick=()=>go(()=>screenSheet(st.typeId,st.count));
  document.getElementById('rv').onclick=()=>go(()=>screenSheetReview(st.typeId));
  if(isPB)toast('🎉 신기록!');
}

/* =====================================================================
   복습: 틀리거나 느린 문제를 한 통(db.review[유형])에 모으고, 문제의 "패턴 태그"로 어디서 새는지 집계하며,
   모은 문제 절반 + 같은 패턴의 새 문제 절반으로 복습 세트를 만든다
   ===================================================================== */
const SLOW_K=1.5; // 느림 기준: S 기준 시간(초/문제)의 1.5배 초과
const multiAddHtml=n=>`<span class="sh-2l"><span>${n.slice(0,3).join('+')}</span><span>+${n.slice(3).join('+')} =</span></span>`;
/* 문제 글자(p.text)에서 패턴 태그를 뽑는다. 숫자가 바뀌어도 같은 태그면 같은 패턴 */
function sheetTags(typeId,q){
  const nums=(String(q).match(/\d+(?:\.\d+)?/g)||[]).map(Number);const tags=[];
  const carries=(a,b)=>{let c=0,n=0;while(a>0||b>0){const s=a%10+b%10+c;c=s>=10?1:0;n+=c;a=Math.floor(a/10);b=Math.floor(b/10);}return n;};
  const borrows=(a,b)=>{let br=0,n=0;while(b>0||br){const x=a%10-br,y=b%10;if(x<y){br=1;n++;}else br=0;a=Math.floor(a/10);b=Math.floor(b/10);}return n;};
  const mulCarries=(a,b)=>{let c=0,n=0;while(a>0){const p=(a%10)*b+c;c=Math.floor(p/10);if(c)n++;a=Math.floor(a/10);}return n;};
  const has789=x=>/[789]/.test(String(x));
  switch(SHEET_ALIAS[typeId]||typeId){
    case 'addsub2':case 'addsub4':{const [a,b]=nums;if(a==null||b==null)break;
      if(/−|-/.test(q)){tags.push('뺄셈');const n=borrows(a,b);tags.push(n===0?'받아내림 없음':`받아내림 ${n}회`);if(/0/.test(String(a)))tags.push('앞수에 0');}
      else{tags.push('덧셈');const n=carries(a,b);tags.push(n===0?'받아올림 없음':`받아올림 ${n}회`);if(a+b>=10000)tags.push('합 5자리');}
      break;}
    case 'multiadd':{let s=0,n=0;for(const x of nums){n+=carries(s,x);s+=x;}tags.push(n<=1?'받아올림 적음':n<=3?'받아올림 보통':'받아올림 많음');if(nums.filter(x=>x>=70).length>=3)tags.push('큰 수 많음');break;}
    case 'mul2x1':case 'mul3x1':case 'mul4x1':{const [a,b]=nums;if(a==null||b==null)break;tags.push(`×${b}`);if(b>=7)tags.push('×7·8·9');const n=mulCarries(a,b);tags.push(n===0?'올림 없음':`올림 ${n}회`);if(has789(a))tags.push('7·8·9 포함');break;}
    case 'mulx5':{const [a,b]=nums;if(a==null||b==null)break;tags.push(`×${b}`);if(b===25)tags.push(a%4===0?'4의 배수×25':'4의 배수 아님×25');if(b===5||b===15)tags.push(a%2===0?'짝수':'홀수');break;}
    case 'mul1019':{const [a,b]=nums;if(a==null||b==null)break;tags.push(a>=20&&b>=20?'20단×20단':a<20&&b<20?'10단×10단':'10단×20단');if(a%10+b%10>=10)tags.push('일의 자리 합 10 이상');break;}
    case 'mul11':{const [a,b]=nums;if(a==null||b==null)break;if(b===11){tags.push('×11');tags.push(Math.floor(a/10)+a%10>=10?'자릿수 합 10 이상':'자릿수 합 10 미만');}else tags.push('십등일합');break;}
    case 'mul2x2':{const [a,b]=nums;if(a==null||b==null)break;const near=x=>x>=90||x%10===0||x%10===1||x%10===9;if(a>=90||b>=90)tags.push('90대 포함');if(a%10===0||b%10===0)tags.push('끝자리 0');tags.push(near(a)||near(b)?'보수 쓰기 좋음':'보수 없음');if(has789(a)&&has789(b))tags.push('7·8·9 많음');break;}
    case 'fraccmp':{const [a,b,c,d]=nums;if(d==null)break;const l=a/b,r=c/d;const diff=Math.abs(l-r)/Math.max(l,r)*100;tags.push(diff<3?'차이 3% 미만':diff<8?'차이 3~8%':'차이 8% 이상');if(l>1||r>1)tags.push('가분수');if(b===d)tags.push('분모 같음');if(a===c)tags.push('분자 같음');break;}
    case 'mulcmp':{const [a,b,c,d]=nums;if(d==null)break;const l=a*b,r=c*d;const diff=Math.abs(l-r)/Math.max(l,r)*100;tags.push(diff<3?'차이 3% 미만':diff<8?'차이 3~8%':'차이 8% 이상');tags.push(/\./.test(q)?'소수 포함':'정수만');break;}
  }
  return tags;
}
/* 저장된 문제(q,a)에서 답안지에 표시할 문제 객체를 다시 만든다 */
function rebuildProb(typeId,q,a){
  const tid=SHEET_ALIAS[typeId]||typeId;
  if(tid==='fraccmp'){const m=q.match(/(\d+)\/(\d+) □ (\d+)\/(\d+)/);if(m)return {left:frac(+m[1],+m[2]),right:frac(+m[3],+m[4]),text:q,answer:a,cmp:true};}
  if(tid==='mulcmp'){const m=q.match(/([\d.]+)×([\d.]+) □ ([\d.]+)×([\d.]+)/);if(m)return {left:`<span class="sh-small">${dec(m[1])}×${dec(m[2])}</span>`,right:`<span class="sh-small">${dec(m[3])}×${dec(m[4])}</span>`,text:q,answer:a,cmp:true};}
  if(tid==='multiadd'){const n=q.replace(/\s*=\s*$/,'').split('+').map(Number);if(n.length===5)return {text:q,answer:a,html:multiAddHtml(n)};}
  return {text:q,answer:a};
}
/* 복습 통 읽기 (예전 '느린 문제' 보관함 db.slow 도 합쳐서) */
function reviewPool(typeId){
  const d=db();const a=(d.review&&d.review[typeId])||[];const b=((d.slow&&d.slow[typeId])||[]).map(e=>({...e,slow:true,wrong:!!e.wrong}));
  const m=new Map();[...a,...b].forEach(e=>{const k=e.ts+'|'+e.q;if(!m.has(k))m.set(k,e);});
  return [...m.values()].sort((x,y)=>(x.ts||0)-(y.ts||0));
}
function reviewCounts(){const d=db();const o={};SHEET_TYPES.forEach(t=>{const n=reviewPool(t.id).length;if(n)o[t.id]=n;});return o;}
/* 세트 결과를 복습 통에 반영: 틀렸거나 느린 문제를 꼬리표와 함께 보관 (유형당 최근 80개) */
function addToReview(st,per){
  const t=SHEET_TYPE(st.typeId);const d=db();d.review=d.review||{};
  const arr=reviewPool(st.typeId);
  st.probs.forEach((p,i)=>{const v=per[i];const slow=v!==null&&v>t.sec[0]*SLOW_K;const wrong=!!st.wrong[i];
    if(slow||wrong)arr.push({q:p.text,a:p.answer,sec:v===null?null:Math.round(v*10)/10,wrong,slow,ts:Date.now()+i});});
  d.review[st.typeId]=arr.slice(-80);
  if(d.slow)delete d.slow[st.typeId]; // 예전 보관함은 합쳐졌으므로 정리
  save(d);
}
/* 패턴 집계: 이 유형의 모든 세트 기록(문제별 항목이 있는 것)에서 태그별 출제 수·틀림·평균 시간 */
function patternStats(typeId){
  const t=SHEET_TYPE(typeId);const d=db();const keys=[typeId,...Object.keys(SHEET_ALIAS).filter(k=>SHEET_ALIAS[k]===typeId)];
  const m=new Map();let total=0;
  keys.forEach(k=>(d.records[k]||[]).forEach(r=>{if(r.mode!=='sheet'||!r.items)return;r.items.forEach(it=>{total++;sheetTags(typeId,it.q).forEach(tag=>{const o=m.get(tag)||{tag,n:0,w:0,s:0,ns:0};o.n++;if(it.w)o.w++;if(it.s!=null){o.s+=it.s;o.ns++;}m.set(tag,o);});});}));
  const rows=[...m.values()].map(o=>({...o,wr:o.n?o.w/o.n:0,avg:o.ns?o.s/o.ns:null,ratio:o.ns?(o.s/o.ns)/t.sec[0]:null}));
  rows.sort((a,b)=>((b.wr*2+(b.ratio||1)-1)-(a.wr*2+(a.ratio||1)-1)));
  return {rows,total};
}
/* 복습 세트: 모은 문제 절반(틀림 우선·최근 우선) + 같은 패턴의 새 문제 절반 */
function buildReviewSet(typeId,count){
  const t=SHEET_TYPE(typeId);const pool=reviewPool(typeId);if(!pool.length)return null;
  const ranked=[...pool].sort((a,b)=>((b.wrong?2:0)+(b.slow?1:0))-((a.wrong?2:0)+(a.slow?1:0))||(b.ts||0)-(a.ts||0));
  const nOld=Math.min(pool.length,Math.ceil(count/2));
  const probs=ranked.slice(0,nOld).map(e=>Object.assign(rebuildProb(typeId,e.q,e.a),{src:'pool'}));
  const keyTags=pool.flatMap(e=>sheetTags(typeId,e.q));
  let guard=0;
  while(probs.length<count&&guard++<count*3){
    const target=keyTags.length?cpick(keyTags):null;let p=null;
    for(let k=0;k<150&&target;k++){const c=t.gen();if(sheetTags(typeId,c.text).includes(target)){p=c;break;}}
    p=p||t.gen();if(probs.some(x=>x.text===p.text))continue;p.src='new';p.tag=target;probs.push(p);
  }
  return cshuffle(probs);
}
/* ---------- 복습 화면 ---------- */
function screenSheetReview(typeId){
  const t=SHEET_TYPE(typeId);const pool=reviewPool(typeId);const ps=patternStats(typeId);
  const tagc=tags=>tags.map(x=>`<span class="tagc">${x}</span>`).join('');
  const rows=ps.rows.filter(r=>r.n>=2).slice(0,12);
  app().innerHTML=`
    <button class="back" id="bk">‹ 답안지 연습</button>
    <h1>🔁 복습 · ${t.name}</h1>
    <div class="sub">느림 기준 S×${SLOW_K} = ${dec((t.sec[0]*SLOW_K).toFixed(1))}초/문제 · 모은 문제 ${pool.length}개</div>
    ${pool.length?`<div class="row" style="margin:10px 0"><button class="btn primary center" id="rv20">복습 세트 20문제 ▶</button></div>
      <div class="hint" style="text-align:center;margin-bottom:12px">모은 문제 절반 + 같은 패턴의 새 숫자 절반. 복습 세트는 최고 기록·S 횟수에 들어가지 않아요.</div>`:''}
    <div class="sec-title">패턴별 결과 <span style="color:var(--sub);font-weight:400">(출제 ${ps.total}문제 기준)</span></div>
    <div class="card">${rows.length?`<table class="ptab"><tr><th>패턴</th><th>출제</th><th>틀림</th><th>평균</th><th>S 대비</th></tr>
      ${rows.map(r=>`<tr><td>${r.tag}</td><td>${r.n}</td><td style="${r.wr>=0.3?'color:var(--red);font-weight:700':''}">${r.w}회 (${Math.round(r.wr*100)}%)</td><td>${r.avg==null?'-':dec(r.avg.toFixed(1))+'초'}</td><td style="${r.ratio>=SLOW_K?'color:var(--red);font-weight:700':r.ratio>=1.2?'color:var(--orange)':''}">${r.ratio==null?'-':'×'+dec(r.ratio.toFixed(2))}</td></tr>`).join('')}</table>
      <div class="hint">틀림 30% 이상이나 S 대비 ×${SLOW_K} 이상이면 빨갛게. 이 패턴이 지금 새는 곳이에요.</div>`:`<div class="muted">아직 집계할 세트가 없어요. 세트를 몇 번 풀면 "받아내림 2회", "×7·8·9" 같은 패턴별로 틀림·시간이 쌓입니다.</div>`}
    </div>
    <div class="sec-title">모은 문제 <span style="color:var(--sub);font-weight:400">(최근 순)</span></div>
    <div class="card">${pool.length?[...pool].reverse().slice(0,30).map(e=>`<div class="rvi"><div><b>${dec(e.q)}</b> <span class="muted">${e.a}</span></div>
      <div>${e.wrong?'<span class="tagc bad">틀림</span>':''}${e.slow?`<span class="tagc slow">느림${e.sec!=null?' '+dec(String(e.sec))+'초':''}</span>`:''}${tagc(sheetTags(typeId,e.q))}</div></div>`).join('')+(pool.length>30?`<div class="hint">…외 ${pool.length-30}개</div>`:''):'<div class="muted">모인 문제가 없어요. 세트에서 틀리거나 느렸던 문제가 여기 쌓입니다.</div>'}
      ${pool.length?'<button class="btn center" id="clr" style="margin-top:10px;font-size:13px">이 유형 모은 문제 비우기</button>':''}
    </div>`;
  document.getElementById('bk').onclick=()=>go(screenSheetMenu);
  const b=id=>document.getElementById(id);
  if(b('rv20'))b('rv20').onclick=()=>go(()=>screenSheet(typeId,20,{probs:buildReviewSet(typeId,20)}));
  if(b('clr'))b('clr').onclick=()=>{if(!confirm('이 유형에 모아 둔 문제를 모두 지울까요? (패턴 집계는 남아요)'))return;const d=db();if(d.review)delete d.review[typeId];if(d.slow)delete d.slow[typeId];save(d);screenSheetReview(typeId);};
}
