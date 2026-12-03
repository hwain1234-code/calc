/* =====================================================================
   분수 비교 하나씩
   - 한 문제씩 < / > 를 고르고, 맞혀야 다음으로 넘어감 (틀리면 다시 고름)
   - 맞히면 "암산으로 가장 계산이 적은 방법"을 단계별로 보여주고, 읽은 뒤 다음으로
   - 최선의 방법 판정: 방법마다 머릿속 계산량(비용)을 어림해 가장 싼 것을 고른다
   - 숫자는 필요한 만큼만 어림(앞 1·2·3자리)해서 보여주고, 결론이 뒤집히지 않을 여유가 없을 때만 정확히 계산
       방향만 보기 · 쉬운 수로 가르기 · 차이 빼서 비교(아바타) · 1에서 빠지는 양 · 정수 부분 떼기 · 증가율 · 곱해서 비교
   - 의존: 메인 스크립트의 app/go/db/save/saveSession/today/frac/dec/toast, sheet.js 의 gradeBySec
   ===================================================================== */
const FO_N=10;                 // 한 판 문제 수
const FO_SEC=[7,10,12,15];     // 등급 기준(초/문제): 교재 분수비교 S·A·B·C
const FO_M={dir:'방향만 보기',bm:'쉬운 수로 가르기',dev:'기준에서 벗어난 양',diff:'차이 빼서 비교',one:'빈 부분 비교(1 기준)',int:'정수 부분 떼기',rate:'증가율 비교',cross:'곱해서 비교(예전)'};
const FO_BUCKETS=['<1%','1~3%','3~5%','5~10%','10%+'];
const foBucket=g=>g<1?'<1%':g<3?'1~3%':g<5?'3~5%':g<10?'5~10%':'10%+';

/* ---------- 숫자 표시 ---------- */
const foDg=x=>String(Math.floor(Math.abs(x))).length;          // 자릿수
const foDw=x=>[0,0.6,0.8,1.0,1.3,1.6][Math.min(foDg(x),5)];    // 자릿수에 따른 계산 부담
const foMulC=(x,y)=>0.45*Math.max(1,String(Math.round(x)).replace(/0+$/,'').length)*Math.max(1,String(Math.round(y)).replace(/0+$/,'').length); // 곱셈 한 번 (유효숫자 자릿수 곱에 비례)
const foR1=x=>Math.round(x*10)/10;
const foN=x=>{const v=foR1(x);return dec(Number.isInteger(v)?String(v):v.toFixed(1));};
const foEq=x=>Math.abs(x-foR1(x))>1e-9?'≈':'=';
const foBig=x=>x.toLocaleString('en-US');
const foFt=(n,d)=>`${n}/${d}`;
const foPv=v=>v<1?dec((v*100).toFixed(1).replace(/\.0$/,''))+'%':dec(v.toFixed(2).replace(/0$/,'').replace(/\.0$/,''));
const foSgP=r=>(r>=0?'+':'−')+dec((Math.abs(r)*100).toFixed(1).replace(/\.0$/,''))+'%';
const foSym=s=>s==='>'?'&gt;':'&lt;';
const foGrow=(g,times)=>times?`약 ${dec((g+1)>=10?(g+1).toFixed(0):(g+1).toFixed(1))}배`:`약 ${dec(g*100>=10?(g*100).toFixed(0):(g*100).toFixed(1))}%↑`; // 커진 정도: 2배 넘으면 '몇 배', 아니면 '%↑'
const foJ=(w,a,b)=>{const ch=w.charCodeAt(w.length-1);return w+((ch>=0xAC00&&ch<=0xD7A3&&(ch-0xAC00)%28)?a:b);}; // 받침에 맞는 조사

/* ---------- 쉬운 수(기준값) 목록: 값, 표시, 분모에 하는 계산, 계산 부담 ---------- */
const FO_BMK=(()=>{const L=[];const add=(v,label,op,rc)=>L.push({v,label,op,rc});
  add(1,'1',{t:'one'},0.3);
  // 1보다 작은 분수: "분모가 분자의 몇 배?" → 분자×q 와 분모 비교 (q=2~12)
  for(let q=2;q<=12;q++)add(1/q,`1/${q}`,{t:'ratio',p:1,q},q===2?0.6:q<=5?0.8:q===10?0.7:1.0);
  // 분자×q 와 분모×p 비교 (2/3, 3/4, 2/5, 3/5, 4/5, 3/10, 7/10, 9/10)
  [[2,3],[3,4],[2,5],[3,5],[4,5],[3,10],[7,10],[9,10]].forEach(([pp,q])=>add(pp/q,`${pp}/${q}`,{t:'ratio',p:pp,q},1.3));
  // 소수 곱셈 기준 (분모×0.35 등): 다른 방법이 없을 때만 쓰이도록 비싸게
  [15,35,45,55,65,85,95].forEach(q=>add(q/100,`${q}%`,{t:'mul',m:q/100},2.4));
  add(0.01,'1%',{t:'mul',m:0.01},1.0);[2,3,4,5].forEach(q=>add(q/100,`${q}%`,{t:'mul',m:q/100},1.4)); // 벗어난 양처럼 작은 비율 비교용
  // 1보다 큰 분수: "분자가 분모의 몇 배?" → 분모×k 와 분자 비교
  for(let k=11;k<=19;k++){if(k===15)continue;add(k/10,`${k/10}배`,{t:'mul',m:k/10},1.5);}
  add(1.5,'1.5배',{t:'mul',m:1.5},1.2);add(1.25,'1.25배',{t:'mul',m:1.25},1.6);
  for(let m=2;m<=20;m++){add(m,`${m}배`,{t:'mul',m},m===2?0.7:m<=9?1.0:1.2);if(m<=10)add(m+0.5,`${m+0.5}배`,{t:'mul',m:m+0.5},1.5);}
  return L;})();
const foOpExpr=(d,op)=>op.t==='ratio'?(op.p===1?`${d}÷${op.q}`:`${d}÷${op.q}×${op.p}`):op.t==='div'?`${d}÷${op.k}`:op.t==='divmul'?`${d}÷${op.k}×${op.m}`:`${d}×${dec(String(op.m))}`;
const foOpName=op=>op.t==='ratio'?(op.p===1?`분자×${op.q}`:`분자×${op.q}, 분모×${op.p}`):op.t==='one'?'분자·분모 비교':`분모×${dec(String(op.m))}`;
const foHow=op=>op.t==='ratio'?(op.p===1?`분자에 ${op.q}를 곱해 분모와 비교하면 끝 (분모가 분자의 ${op.q}배를 넘는지).`:`분자×${op.q}와 분모×${op.p}를 비교하면 끝.`):op.t==='one'?'분자와 분모만 비교하면 끝.':`분모에 ${dec(String(op.m))}을 곱해 분자와 비교하면 끝.`;
/* 기준값 비교 한 번의 계산 부담 */
const foFitCost=(b,f)=>b.op.t==='one'?0.3:b.op.t==='ratio'?b.rc*(foSw(f.n2)+(b.op.p>1?foSw(f.d2):0)):b.rc*foSw(f.d2);

/* ---------- 어림: 앞 k자리(유효숫자)로 반올림. 결론이 뒤집히지 않을 여유가 있을 때만 쓴다 ----------
   앞 1자리: 비교하는 값이 25% 넘게 벌어질 때 · 앞 2자리: 4% 넘게 · 앞 3자리: 1.2% 넘게 · 그보다 가까우면 정확히 */
const foSigN=x=>Math.max(1,String(Math.round(Math.abs(x))).replace(/0+$/,'').length); // 유효숫자 개수
// 앞 k자리로 반올림. 원래 유효숫자가 2자리 이하인 수(97, 220, 3000 …)는 이미 쉬우니 그대로 둔다
const foSig=(x,k)=>{if(k>=9||x===0||foSigN(x)<=2)return x;const p=Math.pow(10,foDg(x)-k);return p<=1?x:Math.round(x/p)*p;};
const foSw=x=>[0,0.5,0.75,1.0,1.3,1.6][Math.min(foSigN(x),5)];                       // 그 수로 곱셈·나눗셈하는 부담
const FO_REQ={1:0.25,2:0.04,3:0.012};
/* 분수 n/d 를 기준값 v 와 비교할 때 쓸 어림 (가장 거친 것부터) */
function foFit(n,d,b){
  const v=b.v,trueS=n-d*v;
  for(const k of [1,2,3,9]){
    const n2=foSig(n,k),d2=foSig(d,k);if(n2<=0||d2<=0)continue;
    const x=d2*v;
    if(k===9||(n2===n&&d2===d)){ // 반올림 없이 그대로
      if(Math.abs(trueS)<1e-9)return {k:9,n2:n,d2:d,x,eq:true,approx:false,mg:0};
      if(b.op.t==='ratio'){if(Math.abs(n*b.op.q-d*b.op.p)<0.5)return null;} // 동점에 가까우면 제외
      else{const gd=Math.abs(x*10-Math.round(x*10))<1e-6?0.3:0.6;if(Math.abs(n-x)<gd)return null;}
      return {k:9,n2:n,d2:d,x,up:n>x,approx:false,mg:Math.abs(n-x)/x*100};
    }
    if(Math.abs(trueS)<1e-9)continue; // 기준값과 정확히 같은 분수는 반올림하지 않음
    // 실제 여유(trueM)가 이 단계 기준 이상이고, 반올림 오차가 그 여유의 절반 이하이면서 5% 이하일 때만 어림 (값이 눈에 띄게 달라 보이면 안 씀)
    const trueM=Math.abs(trueS)/(d*v),err=Math.abs(n2-n)/n+Math.abs(d2-d)/d,m=(n2-x)/x;
    if((m>0)===(trueS>0)&&trueM>=FO_REQ[k]&&err<=Math.min(trueM*0.5,0.05))return {k,n2,d2,x,up:m>0,approx:true,mg:trueM*100};
  }
  return null;
}
function foBmLine(n,d,f,b,lab){
  const L=lab?`${lab} `:'';
  const shown=f.approx?`${foFt(n,d)} ≈ ${foFt(f.n2,f.d2)}`:foFt(n,d);
  if(b.op.t==='one'){
    if(f.eq)return `${L}${shown}: 분자 = 분모 → <b>정확히 1</b>`;
    return `${L}${shown}: 분자 ${f.n2} ${f.up?'&gt;':'&lt;'} 분모 ${f.d2} → <b>1 ${f.up?'넘음':'안 됨'}</b>`;
  }
  if(b.op.t==='ratio'){
    const {p:pp,q}=b.op,Lv=f.n2*q,Rv=f.d2*pp;
    const left=`${f.n2}×${q} = ${foN(Lv)}`,right=pp===1?`분모 ${f.d2}`:`${f.d2}×${pp} = ${foN(Rv)}`;
    if(f.eq)return `${L}${shown}: ${left}, ${right} → 같음 → <b>정확히 ${b.label}</b>`;
    const tail=pp===1?`분모가 분자의 ${q}배 ${f.up?'안 됨':'넘음'} → <b>${b.label} ${f.up?'넘음':'안 됨'}</b>`:`<b>${b.label} ${f.up?'넘음':'안 됨'}</b>`;
    return `${L}${shown}: ${left} ${f.up?'&gt;':'&lt;'} ${right} → ${tail}`;
  }
  if(f.eq)return `${L}${shown}: ${foOpExpr(f.d2,b.op)} = ${foN(f.x)} → 분자와 같음 → <b>정확히 ${b.label}</b>`;
  return `${L}${shown}: ${foOpExpr(f.d2,b.op)} ${foEq(f.x)} ${foN(f.x)} → ${f.n2} ${f.up?'&gt;':'&lt;'} ${foN(f.x)} → <b>${b.label} ${f.up?'넘음':'안 됨'}</b>`;
}
/* 두 분수 사이에 있는 쉬운 수 중, 어림까지 고려해 계산이 가장 싼 것 */
function foBmCompare(n1,d1,n2,d2,lab1,lab2){
  let best=null;
  for(const b of FO_BMK){
    const s1=n1-d1*b.v,s2=n2-d2*b.v,z1=Math.abs(s1)<1e-9,z2=Math.abs(s2)<1e-9;
    if(!((s1*s2<0)||(z1&&!z2)||(z2&&!z1)))continue;
    const f1=foFit(n1,d1,b),f2=foFit(n2,d2,b);if(!f1||!f2)continue;
    const bigger=z1?(s2>0?2:1):z2?(s1>0?1:2):(s1>0?1:2);
    const cost=foFitCost(b,f1)+foFitCost(b,f2);
    if(!best||cost<best.cost)best={cost,b,bigger,f1,f2};
  }
  if(!best)return null;
  best.lines=[foBmLine(n1,d1,best.f1,best.b,lab1),foBmLine(n2,d2,best.f2,best.b,lab2)];
  best.lv=Math.max(best.f1.approx?best.f1.k:0,best.f2.approx?best.f2.k:0);
  best.mg=Math.min(best.f1.eq?99:best.f1.mg,best.f2.eq?99:best.f2.mg);
  return best;
}
/* 두 분수(보통 작은 수)끼리의 비교: 방향 → 쉬운 수 → 기준에서 벗어난 양 → 배수 비교 중 가장 싼 것. bigger: 1 또는 2
   곱해서 비교는 쓰지 않는다. 어느 것도 안 되면 null */
function foInner(n1,d1,n2,d2,lab1,lab2,depth,opt){
  depth=depth||0;opt=opt||{};
  const C=[];
  const v1=n1/d1,v2=n2/d2;
  if(((n1>=n2&&d1<=d2)||(n1<=n2&&d1>=d2))&&v1!==v2){
    const big=v1>v2?1:2;
    C.push({kind:'dom',cost:0.1,bigger:big,lv:0,lines:[`${lab1} ${foFt(n1,d1)} vs ${lab2} ${foFt(n2,d2)}: 분자 ${n1} vs ${n2}, 분모 ${d1} vs ${d2} → 분자가 크고 분모가 작은 <b>${foJ(big===1?lab1:lab2,'이','가')} 큼</b>`]});
  }
  const bm=foBmCompare(n1,d1,n2,d2,lab1,lab2);if(bm){bm.kind='bm';C.push(bm);}
  if(depth===0){const dv=foDevCompare(n1,d1,n2,d2,lab1,lab2);if(dv){dv.kind='dev';C.push(dv);}}
  // 커진 정도 비교: 분자·분모가 모두 큰 쪽으로 갈 때 분자가 커진 정도 vs 분모가 커진 정도 (확실히 차이 날 때만)
  if(opt.times&&!((n1>=n2&&d1<=d2)||(n1<=n2&&d1>=d2))){ // 빈 부분·나머지처럼 '얼마나 커졌나'가 자연스러운 비교에서만
    const B=n1>n2?1:2,[nb,db,ns,ds]=B===1?[n1,d1,n2,d2]:[n2,d2,n1,d1];
    const gN=nb/ns-1,gD=db/ds-1;
    if(gN>0&&gD>0&&Math.abs(gN-gD)>=Math.max(0.25*Math.max(gN,gD),0.02)){
      const lb=B===1?lab1:lab2,ls=B===1?lab2:lab1,numMore=gN>gD,tm=Math.max(gN,gD)>=1;
      C.push({kind:'times',cost:2.0,bigger:numMore?B:3-B,lv:0,ns,nb,ds,db,gN,gD,tm,
        lines:[`${ls} → ${lb}: 분자 ${ns}→${nb} (${foGrow(gN,tm)}), 분모 ${ds}→${db} (${foGrow(gD,tm)}) → ${numMore?'분자가':'분모가'} 더 많이 커져서 <b>${foJ(numMore?lb:ls,'이','가')} 큼</b>`]});
    }
  }
  if(!C.length)return null;
  C.sort((x,y)=>x.cost-y.cost);
  return C[0];
}
/* 기준에서 벗어난 양: 두 분수가 쉬운 수 r의 같은 쪽 가까이에 있으면, r에서 얼마나 모자라는지(넘치는지)만 비교.
   예) 33/67 vs 47/102: 1/2에서 33/67은 0.5 모자람(0.5/67), 47/102는 4 모자람(4/102) → 덜 모자란 33/67이 큼 */
function foDevCompare(n1,d1,n2,d2,lab1,lab2){
  let best=null;const v1=n1/d1,v2=n2/d2;
  for(const b of FO_BMK){
    if(b.op.t==='one'||b.v<0.1)continue;               // 1 기준은 '1에서 빠지는 양'에서 따로 다룸
    const s1=v1-b.v,s2=v2-b.v;if(s1*s2<=0)continue;     // 둘 다 기준의 같은 쪽
    if(Math.max(Math.abs(s1),Math.abs(s2))/b.v>0.2)continue; // 둘 다 기준 가까이(20% 이내)
    const x1=foR1(d1*b.v),x2=foR1(d2*b.v);               // 기준만큼의 분자(소수 한 자리)
    const E1=foR1(Math.abs(n1-x1)),E2=foR1(Math.abs(n2-x2));if(!(E1>0&&E2>0))continue;
    if((E1/d1>E2/d2)!==(Math.abs(s1)>Math.abs(s2)))continue; // 반올림으로 뒤집히면 제외
    const below=s1<0,word=below?'모자람':'넘침';
    const inn=foInner(E1,d1,E2,d2,`${lab1} ${word}`,`${lab2} ${word}`,1);if(!inn)continue;
    const dev1Big=inn.bigger===1,bigger=below?(dev1Big?2:1):(dev1Big?1:2);
    const cost=b.rc*(foSw(d1)+foSw(d2))+0.3+inn.cost+0.4;
    if(!best||cost<best.cost)best={cost,bigger,b,below,word,x1,x2,E1,E2,inn};
  }
  if(!best)return null;
  const {b,below,word}=best;
  const L=(n,d,x,E,lab)=>`${lab} ${foFt(n,d)}: ${foOpExpr(d,b.op)} ${foEq(d*b.v)} ${foN(x)} → ${below?`${foN(x)}−${n}`:`${n}−${foN(x)}`} = ${foN(E)} ${word} → ${foFt(foN(E),d)}`;
  best.lines=[L(n1,d1,best.x1,best.E1,lab1),L(n2,d2,best.x2,best.E2,lab2),...best.inn.lines,
    `${b.label}에서 ${below?'덜 모자란':'더 넘치는'} <b>${foJ(best.bigger===1?lab1:lab2,'이','가')} 큼</b>`];
  best.lv=0;best.mg=null;best.why=`두 분수 모두 쉬운 수 <b>${b.label}</b> 바로 ${below?'아래':'위'}에 있어요. ${b.label}에서 얼마나 ${below?'모자라는지':'넘치는지'}만 비교하면 숫자가 아주 작아져요. ${below?'덜 모자란':'더 넘치는'} 쪽이 큰 분수.`;
  return best;
}
/* 어림 뺄셈: 큰 수 기준 앞 k자리 단위로 둘 다 반올림해서 뺀다 */
function foSubFit(x,y,k){
  if(k>=9)return {x2:x,y2:y,v:x-y,approx:false};
  const unit=Math.pow(10,foDg(Math.max(x,y))-k);
  if(unit<=1)return {x2:x,y2:y,v:x-y,approx:false};
  if(unit>0.12*(x-y))return null; // 반올림 단위가 차이에 비해 크면(오차 12% 넘을 수 있으면) 이 단계는 못 씀
  const x2=Math.round(x/unit)*unit,y2=Math.round(y/unit)*unit;
  return {x2,y2,v:x2-y2,approx:x2!==x||y2!==y};
}
const foSubCost=s=>{const g=Math.max(foSigN(s.x2),foSigN(s.y2));return g<=1?0.1:g===2?0.2:g===3?0.35:0.5;};
const foSubLine=(s,x,y)=>s.approx?`${x}−${y} ≈ ${s.x2}−${s.y2} = ${s.v}`:`${x}−${y} = ${s.v}`;
/* 뺄셈 두 번 + 작은 분수 비교로 끝나는 방법들(차이 빼기·증가율·1에서 빠지는 양·정수 떼기)의 공통 틀
   뺄셈은 앞 2자리 → 3자리 → 정확히 순서로, 어림한 값끼리도 충분히 벌어져 있고 결론이 맞을 때만 채택 */
function foTwoSub(subs,mk,truthBig,lab1,lab2,opt){
  let best=null;
  const ex=subs.map(([x,y])=>x-y),qT=mk(ex);
  const gT=Math.abs(qT.n1/qT.d1-qT.n2/qT.d2)/Math.min(qT.n1/qT.d1,qT.n2/qT.d2); // 정확한 값끼리의 벌어진 정도
  for(const k of [2,3,9]){
    const S=subs.map(([x,y])=>foSubFit(x,y,k));
    if(S.some(s=>!s||!(s.v>0)))continue;
    const q=mk(S.map(s=>s.v));
    if([q.n1,q.d1,q.n2,q.d2].some(x=>!(x>0)))continue;
    const used=S.some(s=>s.approx);
    const err=S.reduce((e,s,i)=>e+Math.abs(s.v-ex[i])/ex[i],0); // 어림 뺄셈의 상대 오차 합
    if(used&&err>gT*0.5)continue;                               // 오차가 벌어진 정도의 절반을 넘으면 그 어림은 못 믿음
    const g=gT;
    const inn=foInner(q.n1,q.d1,q.n2,q.d2,lab1,lab2,0,opt);
    if(!inn||inn.bigger!==truthBig)continue;
    const cost=S.reduce((c,s)=>c+foSubCost(s),0)+inn.cost;
    if(!best||cost<best.cost)best={cost,S,q,inn,lv:Math.max(used?k:0,inn.lv||0),mg:inn.mg!=null?inn.mg:g*100};
  }
  return best;
}

/* ---------- 최선의 방법 판정 ---------- */
function foSolve(a,b,c,d){
  const v1=a/b,v2=c/d;if(v1===v2)return null;
  const leftBig=v1>v2,win=leftBig?'왼쪽':'오른쪽',lose=leftBig?'오른쪽':'왼쪽',sym=leftBig?'>':'<';
  const gap=Math.abs(v1-v2)/Math.min(v1,v2)*100;
  const M=[];
  const isDir=(a>=c&&b<=d)||(a<=c&&b>=d);
  // 1) 방향
  if(isDir){
    const ar=(x,y)=>x===y?'같음':x<y?'커짐':'작아짐';
    M.push({k:'dir',cost:0,ok:true,lv:0,
      why:'분자가 큰 쪽이 분모는 작거나 같아요. 계산할 필요가 없습니다.',
      steps:[`왼쪽 → 오른쪽: 분자 ${a} → ${c} (${ar(a,c)}), 분모 ${b} → ${d} (${ar(b,d)})`,`분자가 크고 분모가 작은(또는 같은) <b>${win}이 큼</b>`],
      short:'분자·분모의 방향만 봐도 끝'});
  }
  // 2) 쉬운 수로 가르기
  const bm=foBmCompare(a,b,c,d,'왼쪽','오른쪽');
  if(bm)M.push({k:'bm',cost:bm.cost,ok:(bm.bigger===1)===leftBig,lv:bm.lv,mg:bm.mg,
    why:`두 분수가 <b>${bm.b.label}</b> 기준으로 위아래로 갈려요. ${foHow(bm.b.op)}`,
    steps:[...bm.lines,`${bm.b.label} 기준으로 비교하면 → <b>${win}이 큼</b>`],
    short:`기준 ${bm.b.label}: ${foOpName(bm.b.op)} 두 번`});
  // 2-1) 기준에서 벗어난 양
  const dv=foDevCompare(a,b,c,d,'왼쪽','오른쪽');
  if(dv)M.push({k:'dev',cost:dv.cost,ok:(dv.bigger===1)===leftBig,lv:0,why:dv.why,steps:dv.lines,
    short:`${dv.b.label}에서 ${dv.word}: ${foFt(foN(dv.E1),b)} vs ${foFt(foN(dv.E2),d)}`});
  if(!isDir){
    const [p1,q1,p2,q2,bigS,smallS]=a>c?[a,b,c,d,'왼쪽','오른쪽']:[c,d,a,b,'오른쪽','왼쪽'];
    const dn=p1-p2,dd=q1-q2;
    // 3) 차이 빼서 비교: 큰 쪽 = 작은 쪽 + (차이 분자)/(차이 분모)
    const T1=foTwoSub([[p1,p2],[q1,q2]],v=>({n1:v[0],d1:v[1],n2:p2,d2:q2}),dn/dd>p2/q2?1:2,'차이','출발');
    if(T1){const addBig=T1.inn.bigger===1;
      M.push({k:'diff',cost:T1.cost+0.4,ok:addBig===(bigS===win),lv:T1.lv,mg:T1.mg,
        why:`분자·분모가 모두 ${bigS}이 커요. 뺄셈하면 네 수가 남아요: 출발(${smallS}) ${foFt(p2,q2)}, 차이 ${foFt(T1.q.n1,T1.q.d1)}. ${bigS}은 출발에 차이를 더한 것이라, <b>차이 분수와 출발 분수</b> 중 어느 쪽 비율이 높은지만 보면 돼요.`,
        steps:[`출발 ${smallS} ${foFt(p2,q2)} · 차이: 분자 ${foSubLine(T1.S[0],p1,p2)}, 분모 ${foSubLine(T1.S[1],q1,q2)} → 차이 ${foFt(T1.q.n1,T1.q.d1)}`,...T1.inn.lines,
          `차이가 출발보다 ${addBig?'분자가':'분모가'} 상대적으로 더 많이 늘어난 셈 → ${bigS}이 ${addBig?'커짐':'작아짐'} → <b>${win}이 큼</b>`],
        short:`차이 ${foFt(T1.q.n1,T1.q.d1)} vs 출발 ${foFt(p2,q2)}`});}
    // 4) 증가율: 작은 쪽 → 큰 쪽으로 분자·분모가 몇 % 늘었나 (분자 증가/작은 분자 vs 분모 증가/작은 분모)
    const T2=foTwoSub([[p1,p2],[q1,q2]],v=>({n1:v[0],d1:p2,n2:v[1],d2:q2}),dn/p2>dd/q2?1:2,'분자 증가율','분모 증가율');
    if(T2){const numMore=T2.inn.bigger===1;
      M.push({k:'rate',cost:T2.cost+0.5,ok:numMore===(bigS===win),lv:T2.lv,mg:T2.mg,
        why:`같은 네 수(출발 ${foFt(p2,q2)}, 차이 ${foFt(T2.q.n1,T2.q.n2)})를 이번엔 <b>분자끼리, 분모끼리</b> 묶어요. 출발에서 분자가 늘어난 비율과 분모가 늘어난 비율 중 큰 쪽을 보면 돼요. 분자가 더 많이 늘면 ${bigS}이 커요.`,
        steps:[`출발 ${smallS} ${foFt(p2,q2)} · 분자 ${foSubLine(T2.S[0],p1,p2)} → 분자 증가율 ${foFt(T2.q.n1,p2)}`,`분모 ${foSubLine(T2.S[1],q1,q2)} → 분모 증가율 ${foFt(T2.q.n2,q2)}`,...T2.inn.lines,
          `${numMore?'분자':'분모'}가 더 많이 늘었으니 ${bigS}이 ${numMore?'커짐':'작아짐'} → <b>${win}이 큼</b>`],
        short:`분자 증가율 ${foFt(T2.q.n1,p2)} vs 분모 증가율 ${foFt(T2.q.n2,q2)}`});}
    // 5) 빈 부분 비교 (둘 다 1/2 ~ 1 사이): 1을 꽉 찬 상태로 보고 빈 부분(분모−분자)을 비교
    if(v1<1&&v2<1&&Math.min(v1,v2)>=0.5){
      const T3=foTwoSub([[b,a],[d,c]],v=>({n1:v[0],d1:b,n2:v[1],d2:d}),(b-a)/b>(d-c)/d?1:2,'왼쪽 빈 부분','오른쪽 빈 부분',{times:true});
      if(T3){const leftMore=T3.inn.bigger===1,I=T3.inn,e1=T3.q.n1,e2=T3.q.n2;
        let mid=I.lines;
        if(I.kind==='dom'){ // 빈 부분은 작은데 분모는 크다
          const [ew,el,dw,dl]=leftBig?[e1,e2,b,d]:[e2,e1,d,b];
          mid=[`빈 부분은 ${win}이 ${ew<el?'더 작고':'같고'} (${ew} vs ${el}), 분모는 ${win}이 ${dw>dl?'더 큼':'같음'} (${dw} vs ${dl}) → ${win}이 덜 비어 있음`];
        }else if(I.kind==='times'){ // 빈 부분도 커졌을 때: 빈 부분이 커진 정도 vs 분모가 커진 정도
          const sb=e1>e2?'왼쪽':'오른쪽',ss=e1>e2?'오른쪽':'왼쪽';
          mid=[`빈 부분이 작은 ${ss} → 큰 ${sb}: 빈 부분 ${I.ns}→${I.nb} (${foGrow(I.gN,I.tm)}), 분모 ${I.ds}→${I.db} (${foGrow(I.gD,I.tm)})`,
            I.gN>I.gD?`빈 부분이 분모보다 더 많이 커졌으니 ${sb}이 더 비어 있음`:`분모가 빈 부분보다 더 많이 커졌으니 ${sb}이 오히려 덜 비어 있음`];
        }
        M.push({k:'one',cost:T3.cost+0.3,ok:leftMore!==leftBig,lv:T3.lv,mg:T3.mg,
          why:'두 분수 모두 1에 가까워요. 1을 꽉 찬 상태로 보고 빈 부분(분모−분자)이 얼마나 되는지 비교해요. 덜 비어 있는(더 꽉 찬) 쪽이 큰 분수.',
          steps:[`왼쪽 ${foFt(a,b)}: 빈 부분 ${foSubLine(T3.S[0],b,a)} → ${foFt(e1,b)}`,`오른쪽 ${foFt(c,d)}: 빈 부분 ${foSubLine(T3.S[1],d,c)} → ${foFt(e2,d)}`,...mid,`덜 비어 있는(더 꽉 찬) <b>${win}이 큼</b>`],
          short:`빈 부분 ${foFt(e1,b)} vs ${foFt(e2,d)}`});}
    }
    // 6) 정수 부분 떼기 (둘 다 1 넘고 정수 부분이 같을 때)
    const k1=Math.floor(v1),k2=Math.floor(v2);
    if(k1>=1&&k1===k2&&a!==k1*b&&c!==k1*d){
      const k=k1;
      const T4=foTwoSub([[a,k*b],[c,k*d]],v=>({n1:v[0],d1:b,n2:v[1],d2:d}),(a-k*b)/b>(c-k*d)/d?1:2,'왼쪽 나머지','오른쪽 나머지',{times:true});
      if(T4){const mc=k===1?0:(k===2?0.9:1.3)*(foSw(b)+foSw(d));
        M.push({k:'int',cost:mc+T4.cost+0.3,ok:(T4.inn.bigger===1)===leftBig,lv:T4.lv,mg:T4.mg,
          why:`둘 다 ${k}배는 넘어요. ${k}를 떼고 남은 부분끼리만 비교하면 숫자가 작아집니다.`,
          steps:[`왼쪽: ${k===1?'':`${b}×${k} = ${k*b}, `}${foSubLine(T4.S[0],a,k*b)} → 나머지 ${foFt(T4.q.n1,b)}`,`오른쪽: ${k===1?'':`${d}×${k} = ${k*d}, `}${foSubLine(T4.S[1],c,k*d)} → 나머지 ${foFt(T4.q.n2,d)}`,...T4.inn.lines,`나머지가 큰 <b>${win}이 큼</b>`],
          short:`${k}를 떼고 ${foFt(T4.q.n1,b)} vs ${foFt(T4.q.n2,d)}`});}
    }
  }
  const ms=M.filter(m=>m.ok).sort((x,y)=>x.cost-y.cost);
  return {methods:ms,best:ms[0],gap,bucket:foBucket(gap),win,lose,sym,v1,v2};
}
const foCostLabel=c=>c<=0.5?'계산 없음':c<=3?'계산 적음':c<=5?'계산 보통':'계산 많음';
function foExplainHTML(an){
  if(!an||!an.best)return `<div class="fo-exp"><div class="fo-why">이 문제는 두 값이 너무 가까워서 어림으로 가르기 어려운 문제예요. 실전이라면 넘기고 나중에 보는 게 낫습니다.</div></div>`;
  const m=an.best,alts=an.methods.slice(1,4);
  return `<div class="fo-exp">
    <div class="fo-vals">왼쪽 ≈ ${foPv(an.v1)} · 오른쪽 ≈ ${foPv(an.v2)} · 차이 ${dec(an.gap.toFixed(1))}%</div>
    <div class="fo-best"><span class="fo-tag">최선</span>${FO_M[m.k]} <span class="fo-ez">${foCostLabel(m.cost)}</span></div>
    <div class="fo-why">${m.why}</div>
    <ol class="fo-steps">${m.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
    <div class="fo-con">답: 왼쪽 <b>${foSym(an.sym)}</b> 오른쪽</div>
    ${m.lv>=1?`<div class="fo-tip">💡 앞 ${m.lv}자리 어림이면 충분해요. 비교하는 값이 약 ${dec(m.mg<10?m.mg.toFixed(1):m.mg.toFixed(0))}% 벌어져 있어서 어림 오차로는 뒤집히지 않아요. 단, 분자는 올리고 분모는 내리는 식으로 반대로 반올림하면 오차가 겹쳐요.</div>`
      :(m.k!=='dir'&&an.gap<3?`<div class="fo-tip">💡 비교하는 값이 아주 가까워서 어림하면 뒤집힐 수 있어요. 이 문제는 그대로 계산했어요.</div>`:'')}
    ${alts.length?`<details class="fo-alt"><summary>다른 방법 ${alts.length}개 보기</summary>${alts.map(x=>`<div class="fo-alti"><b>${FO_M[x.k]}</b> <span class="fo-ez">${foCostLabel(x.cost)}</span><br>${x.short}</div>`).join('')}</details>`:''}
  </div>`;
}

/* ---------- 문제 만들기: 값 차이를 근소(35%)·보통(40%)·넉넉(25%)으로 섞음 ---------- */
function foGen(){
  for(let t=0;t<300;t++){
    const r=Math.random();const dig=r<.15?2:r<.85?3:4;
    const b=R(dig===2?20:dig===3?100:1000,dig===2?99:dig===3?999:9999);
    const v=Math.random()<.85?0.12+Math.random()*0.83:1.05+Math.random()*3.4;
    const a=Math.round(v*b);if(a<5)continue;
    const q=Math.random();const g=(q<.35?0.5+Math.random()*2.5:q<.75?3+Math.random()*5:8+Math.random()*12)/100;
    const v2=(a/b)*(Math.random()<.5?1+g:1/(1+g));
    const u=(0.03+Math.random()*0.42)*(Math.random()<.5?1:-1);
    const d=Math.max(12,Math.round(b*(1+u)));const c=Math.round(v2*d);
    if(c<5||a*d===c*b)continue;
    const real=Math.abs(a/b-c/d)/Math.min(a/b,c/d)*100;if(real<0.3||real>25)continue;
    const P=Math.random()<.5?{a:c,b:d,c:a,d:b}:{a,b,c,d};
    P.ans=P.a*P.d>P.c*P.b?'>':'<';
    P.an=foSolve(P.a,P.b,P.c,P.d);if(!P.an||!P.an.best)continue;
    return P;
  }
  return null;
}

/* ---------- 저장 ---------- */
function foDb(){const d=db();d.fone=d.fone||{method:{},bucket:{},wrong:[]};d.fone.method=d.fone.method||{};d.fone.bucket=d.fone.bucket||{};d.fone.wrong=d.fone.wrong||[];return d;}
function foRecord(p,ok,t){
  const d=foDb(),f=d.fone;
  const bump=(o,k)=>{o[k]=o[k]||{n:0,w:0};o[k].n++;if(!ok)o[k].w++;};
  bump(f.method,p.an.best.k);bump(f.bucket,p.an.bucket);
  if(!ok){f.wrong.push({a:p.a,b:p.b,c:p.c,d:p.d,t:Math.round(t*10)/10,ts:Date.now()});if(f.wrong.length>60)f.wrong=f.wrong.slice(-60);}
  save(d);
}

/* ---------- 화면: 시작 · 통계 ---------- */
function screenFracOne(){
  const f=foDb().fone;
  const tot=Object.values(f.bucket).reduce((s,x)=>s+x.n,0),totW=Object.values(f.bucket).reduce((s,x)=>s+x.w,0);
  const recs=(db().records.fone||[]);const avgT=recs.length?recs.reduce((s,r)=>s+r.sec,0)/recs.reduce((s,r)=>s+r.total,0):null;
  const pct=(w,n)=>n?Math.round((n-w)/n*100):0;
  const bar=(lb,o)=>`<div class="bar"><span class="lb" style="width:118px">${lb}</span><div class="tr"><div style="width:${pct(o.w,o.n)}%;background:var(--green)"></div></div><span class="nn">${o.n-o.w}/${o.n} · ${pct(o.w,o.n)}%</span></div>`;
  const mrows=Object.keys(FO_M).filter(k=>f.method[k]&&f.method[k].n);
  const brows=FO_BUCKETS.filter(k=>f.bucket[k]&&f.bucket[k].n);
  const recent=f.wrong.slice(-8).reverse();
  app().innerHTML=`
    <button class="back" id="bk">‹ 홈</button>
    <h1>🎯 분수 비교 하나씩</h1>
    <div class="sub">한 문제씩 고르고, 맞히면 암산으로 가장 빠른 풀이를 읽고 넘어가요</div>
    <button class="btn primary big center" id="go">시작 ▶ ${FO_N}문제</button>
    ${tot?`<div class="grid3">
      <div class="stat"><div class="n">${tot}</div><div class="l">푼 문제</div></div>
      <div class="stat"><div class="n">${pct(totW,tot)}%</div><div class="l">첫 시도 정답률</div></div>
      <div class="stat"><div class="n">${avgT==null?'-':dec(avgT.toFixed(1))}<span style="font-size:12px">${avgT==null?'':'초'}</span></div><div class="l">평균 판단</div></div>
    </div>
    <div class="sec-title">최선의 방법별 첫 시도 정답률</div>
    <div class="card">${mrows.map(k=>bar(FO_M[k],f.method[k])).join('')}
      <div class="hint">문제마다 "가장 계산이 적은 방법"으로 분류했어요. 정답률이 낮은 방법이 지금 약한 풀이입니다.</div></div>
    <div class="sec-title">두 값 차이별 첫 시도 정답률</div>
    <div class="card">${brows.map(k=>bar(k,f.bucket[k])).join('')}</div>
    ${recent.length?`<div class="sec-title">최근 틀린 문제 · 눌러서 풀이 보기</div>
      <div class="card">${recent.map((w,i)=>`<div class="fo-item" data-w="${i}"><span>${w.a}/${w.b} ? ${w.c}/${w.d}</span><span class="muted" style="padding:0">${(()=>{const an=foSolve(w.a,w.b,w.c,w.d);return an&&an.best?FO_M[an.best.k]:'어림 어려움';})()}</span></div><div class="fo-more" id="fw${i}" style="display:none"></div>`).join('')}</div>`:''}
    <button class="btn center" id="clr" style="margin-top:10px;font-size:13px;color:var(--sub)">통계 초기화</button>`
    :`<div class="card" style="font-size:14px;line-height:1.7">
      <b>이렇게 진행돼요</b><br>
      · 두 분수 사이에 들어갈 &lt; / &gt; 를 누릅니다. 틀리면 다시 골라야 넘어가요.<br>
      · 맞히면 그 문제를 <b>가장 계산 적게</b> 판단하는 방법이 단계별로 나와요. 쉬운 수(1/2, 1/3, 60% …)로 가르기, 차이만 빼서 비교하기, 1에서 빠지는 양 보기 등.<br>
      · 첫 번째로 누른 답과 시간이 기록되고, 방법별·차이별 정답률이 쌓입니다.</div>`}
  `;
  document.getElementById('bk').onclick=()=>go(screenHome);
  document.getElementById('go').onclick=()=>go(startFracOne);
  app().querySelectorAll('[data-w]').forEach(el=>el.onclick=()=>{const w=recent[+el.dataset.w];const box=document.getElementById('fw'+el.dataset.w);
    if(box.style.display==='none'){const an=foSolve(w.a,w.b,w.c,w.d);box.innerHTML=an?foExplainHTML(an):'';box.style.display='';}else box.style.display='none';});
  const clr=document.getElementById('clr');if(clr)clr.onclick=()=>{if(!confirm('분수 비교 하나씩 통계(방법별·차이별·틀린 문제)를 지울까요? 기록실 기록은 남아요.'))return;const d=db();d.fone={method:{},bucket:{},wrong:[]};save(d);screenFracOne();};
}

/* ---------- 화면: 한 문제씩 ---------- */
function startFracOne(){
  const probs=[];while(probs.length<FO_N){const p=foGen();if(p&&!probs.some(x=>x.a===p.a&&x.b===p.b&&x.c===p.c&&x.d===p.d))probs.push(p);}
  S.fo={probs,i:0,res:[]};renderFracOne();
}
function renderFracOne(){
  const s=S.fo,p=s.probs[s.i],n=s.probs.length,last=s.i===n-1;
  s.t0=performance.now();s.first=null;s.done=false;
  app().innerHTML=`
    <div class="prog"><span>분수 비교 · ${s.i+1} / ${n}</span><span></span><button class="back" id="quit" style="padding:0;font-size:14px">나가기</button></div>
    <div class="pbar"><div style="width:${Math.round(s.i/n*100)}%"></div></div>
    <div class="qbox" id="qbox"><div class="cmp fo-cmp">${frac(p.a,p.b)}<span class="qmark" id="qm">?</span>${frac(p.c,p.d)}</div></div>
    <div class="cmpbtns" id="btns"><button class="cmpbtn" data-c="<">&lt;</button><button class="cmpbtn" data-c=">">&gt;</button></div>
    <div id="fofb"></div>`;
  document.getElementById('quit').onclick=()=>{if(s.i===0&&!s.first||confirm('그만할까요? 지금까지 푼 문제의 통계는 남고, 한 판 기록은 저장되지 않아요.'))go(screenFracOne);};
  const fb=document.getElementById('fofb'),box=document.getElementById('qbox');
  app().querySelectorAll('.cmpbtn').forEach(btn=>btn.onclick=()=>{
    if(s.done||btn.disabled)return;
    const val=btn.dataset.c,ok=val===p.ans,t=(performance.now()-s.t0)/1000;
    if(s.first===null){s.first={ok,t};foRecord(p,ok,t);s.res.push({p,ok,t});}
    box.classList.remove('flash-ok','flash-no');void box.offsetWidth;box.classList.add(ok?'flash-ok':'flash-no');
    if(!ok){btn.disabled=true;btn.classList.add('fo-x');fb.innerHTML=`<div class="fo-no">✕ 아니에요. 다시 골라 보세요</div>`;return;}
    s.done=true;btn.classList.add('fo-o');app().querySelectorAll('.cmpbtn').forEach(b=>b.disabled=true);
    document.getElementById('qm').innerHTML=foSym(p.ans);document.getElementById('qm').classList.add('fo-qok');
    fb.innerHTML=`<div class="fo-ok">${s.first.ok?'✔ 정답':'✔ 두 번째에 정답'} · 판단 ${dec(s.first.t.toFixed(1))}초</div>${foExplainHTML(p.an)}
      <button class="btn primary big center" id="next" style="margin-top:12px">${last?'결과 보기 ▶':'다음 ▶'}</button>`;
    document.getElementById('next').onclick=()=>{if(last)finishFracOne();else{s.i++;go(renderFracOne);}};
    setTimeout(()=>fb.scrollIntoView({behavior:'smooth',block:'start'}),60);
  });
}
function finishFracOne(){
  const s=S.fo,n=s.res.length;
  const sec=s.res.reduce((x,r)=>x+r.t,0),correct=s.res.filter(r=>r.ok).length;
  const g=gradeBySec(FO_SEC,n,sec);
  const prevBest=bestPerProblem('fone');
  saveSession('fone',{date:today(),ts:Date.now(),sec:Math.round(sec*10)/10,total:n,correct,grade:g,partial:false,mode:'fone'});
  const isPB=correct===n&&(prevBest===null||sec/n<prevBest);
  app().innerHTML=`
    <button class="back" id="bk">‹ 분수 비교 하나씩</button>
    <h1>분수 비교 · ${n}문제</h1>
    <div class="grade g${g}">${g}</div>
    ${isPB?`<div style="text-align:center;margin-bottom:12px"><span class="pb-tag">🎉 신기록! ${dec((sec/n).toFixed(1))}초/문제</span></div>`:''}
    <div class="grid3">
      <div class="stat"><div class="n">${correct}/${n}</div><div class="l">첫 시도 정답</div></div>
      <div class="stat"><div class="n">${dec((sec/n).toFixed(1))}<span style="font-size:12px">초</span></div><div class="l">평균 판단</div></div>
      <div class="stat"><div class="n">${s.res.filter(r=>r.p.an.best.k==='diff').length}</div><div class="l">차이 빼기가 최선</div></div>
    </div>
    <div class="hint" style="text-align:center">등급은 첫 번째로 누를 때까지의 시간 기준 · S ${FO_SEC[0]}초/문제</div>
    <div class="sec-title">문제별 · 눌러서 풀이 다시 보기</div>
    <div class="card">${s.res.map((r,i)=>`<div class="fo-item" data-r="${i}"><span>${r.ok?'<span style="color:var(--green)">✔</span>':'<span style="color:var(--red)">✕</span>'} ${r.p.a}/${r.p.b} ${foSym(r.p.ans)} ${r.p.c}/${r.p.d}</span><span class="muted" style="padding:0">${dec(r.t.toFixed(1))}초 · ${FO_M[r.p.an.best.k]}</span></div><div class="fo-more" id="fr${i}" style="display:none"></div>`).join('')}</div>
    <button class="btn primary big center" id="again">한 판 더 ↻</button>
    <button class="btn center" id="home">홈으로</button>`;
  document.getElementById('bk').onclick=()=>go(screenFracOne);
  document.getElementById('home').onclick=()=>go(screenHome);
  document.getElementById('again').onclick=()=>go(startFracOne);
  app().querySelectorAll('[data-r]').forEach(el=>el.onclick=()=>{const box=document.getElementById('fr'+el.dataset.r);
    if(box.style.display==='none'){box.innerHTML=foExplainHTML(s.res[+el.dataset.r].p.an);box.style.display='';}else box.style.display='none';});
  if(isPB)toast('🎉 신기록!');
}
