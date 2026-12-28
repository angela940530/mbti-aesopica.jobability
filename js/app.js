/* app.js — 화면 구성, 문항 진행, 회차 비교, 백업 및 클라우드 설정.
   각 화면은 sub/*.html에서도 열리며 file://의 index.html에서는 해시로 이동합니다. */
(function () {
  'use strict';
  const D=window.FableData,S=window.FableStore,C=window.FableCloud;
  const main=document.querySelector('#main'), nav=document.querySelector('#nav');
  const base=document.body.dataset.base, initial=document.body.dataset.page;
  const single=(location.protocol==='file:' && initial==='home') || !S.available();
  const pages={home:'홈',quiz:'검사하기',result:'검사 결과',history:'회차 비교',types:'캐릭터 도감',references:'참고문헌',settings:'설정'};
  // SEO: 현재 HTML title과 같은 값으로 유지하세요.
  const seoTitles={"home":"이솝우화 성향 테스트 · MBTI 기반 진로 탐색 | 우화의 숲","quiz":"24문항 이솝우화 성향 테스트 | 우화의 숲","result":"나의 성향 테스트 결과 | 우화의 숲","history":"학생별 검사 이력 및 회차 비교 | 우화의 숲","types":"MBTI 16개 유형과 이솝우화 캐릭터 도감 | 우화의 숲","references":"성향 테스트 채점 방식 · 참고문헌 | 우화의 숲","settings":"기록 저장 및 데이터 연결 설정 | 우화의 숲"};
  const esc=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;', '"':'&quot;',"'":'&#39;'}[c]));
  const date=(s)=>new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(s));
  const image=(name)=>`${base}/img/${name}`;
  const percent=(n)=>Math.round(n/6*100);
  const button=(label,page,params={},cls='btn primary')=>`<a class="${cls}" href="${esc(href(page,params))}">${esc(label)}</a>`;
  const title=(eyebrow,heading,desc)=>`<header class="page-title"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(heading)}</h1><p>${esc(desc)}</p></header>`;
  const notice=(s)=>`<aside class="notice">${esc(s)}</aside>`;
  const empty=(heading,desc,action='')=>`<div class="empty card"><div class="empty-icon" aria-hidden="true">❧</div><h2>${esc(heading)}</h2><p>${esc(desc)}</p>${action}</div>`;
  function href(page, params={}) {
    const p=new URLSearchParams(params).toString();
    if (single) return `#${page}${p?'?'+p:''}`;
    if (location.protocol==='file:') return `${base}/index.html#${page}${p?'?'+p:''}`;
    return `${base}/${page==='home'?'':'sub/'+page+'.html'}${p?'#'+p:''}`;
  }
  function go(page,params={}) { location.href=href(page,params); }
  function route() {
    if(single) { const [p,q]=location.hash.slice(1).split('?'); return [pages[p]?p:initial,new URLSearchParams(q||'')]; }
    return [initial,new URLSearchParams(location.hash.slice(1))];
  }
  function renderNav(page) {
    nav.innerHTML=['home','quiz','result','history','types','references','settings'].map(p=>`<a ${page===p?'aria-current="page"':''} href="${esc(href(p))}">${pages[p]}</a>`).join('');
    document.querySelector('#brand').href=href('home');
  }
  function set(html){main.innerHTML=html;}
  function status(id,msg,error=false){const el=document.getElementById(id);if(el){el.textContent=msg;el.classList.toggle('error',error);}}
  function getRows(){return S.rounds();}
  function latest(rows){return rows[rows.length-1];}
  function badge(r){return `<span class="type-pill">${r.type}</span>`;}

  // 홈: 상담 시작, 도감 및 이력 확인으로 연결합니다.
  function renderHome(){
    const rows=getRows(), recent=latest(rows);
    set(`<section class="hero"><div class="hero-copy"><p class="eyebrow">이솝우화로 만나는 나</p><h1>이솝우화로 만나는<br>나의 성향과 진로.</h1><p class="hero-lead">MBTI의 네 가지 선호 쌍을 참고한 상담용 24문항으로 우화 속 캐릭터와 닮은 성향을 알아보고, 진로와 배움에 대해 이야기해 보세요.</p><div class="actions">${button('검사 시작하기 →','quiz')}${button('캐릭터 둘러보기','types',{},'btn outline')}</div><div class="hero-meta"><span>24개 문항</span><span>16개 캐릭터</span><span>상담 대화용</span></div></div><figure class="hero-art"><img src="${image('forest-fables.png')}" width="1536" height="1024" fetchpriority="high" alt="숲에서 여우, 사자, 생쥐, 거북이와 새가 펼쳐진 이야기책을 함께 보는 삽화"><figcaption>한 권의 이야기, 서로 다른 가능성</figcaption></figure></section>
    <section class="section"><div class="section-head"><h2>상담을 시작하는 세 가지 단계</h2></div><div class="grid three"><article class="card step"><span class="step-num">01</span><h3>질문에 답하기</h3><p>최근의 자연스러운 행동을 떠올려 두 선택지 중 하나를 고릅니다.</p></article><article class="card step"><span class="step-num">02</span><h3>캐릭터 만나기</h3><p>우화 속 주인공과 연결된 성향, 강점과 대화 질문을 살펴봅니다.</p></article><article class="card step"><span class="step-num">03</span><h3>이전 회차 비교하기</h3><p>같은 상담 ID의 기록을 비교하며 경험과 환경의 변화를 이야기합니다.</p></article></div></section>
    <section class="home-record card" data-nosnippet><div><p class="eyebrow">나의 상담 기록</p><h2>${rows.length?'최근 검사 기록':'아직 기록이 없습니다.'}</h2><p>${recent?`${esc(recent.student)} · ${recent.round}회차 · ${recent.type} · ${esc(date(recent.createdAt))}`:'검사를 완료하면 이 브라우저에 기록을 보관할 수 있습니다.'}</p></div>${recent?button('최근 결과 보기','result',{id:recent.id},'btn outline'):button('회차 비교','history',{},'btn outline')}</section>
    ${notice('이 서비스는 공식 MBTI® 검사가 아닌 자체 제작 상담용 탐색 도구입니다. 검사 결과만으로 진로, 선발, 교육 적합성을 결정하지 마세요.')}`);
  }

  // 검사: 4개씩 6단계, 동점 선호 확인, 최종 로컬 저장.
  function renderQuiz(params){
    let student=params.get('student')||'', answers=Array(D.questions.length).fill(null), ties={}, step=0, saving=false;
    const all=getRows();
    function intro(){
      const ids=[...new Set(all.map(r=>r.student))];
      set(`${title('성향 탐색','이솝우화 성향 테스트','정답은 없습니다. 이상적인 모습보다는 최근 자연스럽게 행동한 방식을 기준으로 답해 주세요.')}<div class="quiz-intro card"><form id="start-form"><label for="student">상담 ID 또는 닉네임</label><input id="student" maxlength="40" required value="${esc(student)}" list="student-list" autocomplete="off" placeholder="예: 상담-001"><datalist id="student-list">${ids.map(id=>`<option value="${esc(id)}"></option>`).join('')}</datalist><p class="help">이전 기록과 비교하려면 이전과 동일한 ID를 입력하세요. 실명, 전화번호 등 개인 식별 정보는 입력하지 않는 것을 권장합니다.</p><label class="check"><input type="checkbox" id="agree" required> <span>이 브라우저에 응답과 결과를 저장하는 것을 확인했습니다.</span></label><p class="help">공용 PC에서는 상담이 끝난 뒤 기록을 삭제해 주세요. Supabase 연결 전까지 외부로 검사 기록을 보내지 않습니다.</p><button class="btn primary" type="submit">24문항 시작하기 →</button></form></div>${notice('공식 심리검사 또는 진단 도구가 아니며, 응답은 상담을 위한 대화 자료입니다.')}`);
      document.querySelector('#start-form').onsubmit=e=>{e.preventDefault();student=document.querySelector('#student').value.trim();if(!student){alert('상담 ID를 입력해 주세요.');return;}step=0;questions();};
    }
    function questions(){
      const from=step*4, to=from+4, answered=answers.filter(x=>x!==null).length;
      set(`${title('성향 탐색',`${step+1}단계 / 6단계`,'두 선택지 중 평소에 조금 더 가까운 답을 선택해 주세요.')}<div class="progress-wrap"><div class="between"><span>${esc(student)} 님</span><strong id="answered">${answered}/24 응답</strong></div><div class="progress" role="progressbar" aria-label="응답 진행률" aria-valuemin="0" aria-valuemax="24" aria-valuenow="${answered}"><span id="progress-fill" style="width:${answered/24*100}%"></span></div></div><form id="question-form" class="question-list">${D.questions.slice(from,to).map((q,i)=>`<fieldset class="card question"><legend><span class="q-num">${String(q.id).padStart(2,'0')}.</span> ${esc(q.prompt)}</legend>${[q.a,q.b].map((t,v)=>`<label class="choice ${answers[from+i]===v?'selected':''}"><input type="radio" name="q${q.id}" value="${v}" ${answers[from+i]===v?'checked':''} required><span class="choice-letter">${v===0?'A':'B'}</span><span>${esc(t)}</span></label>`).join('')}</fieldset>`).join('')}<p id="quiz-status" role="status" class="help"></p><div class="actions between"><button type="button" id="prev" class="btn outline">← ${step===0?'처음으로':'이전 단계'}</button><button type="submit" class="btn primary">${step===5?'응답 완료 →':'다음 단계 →'}</button></div></form>`);
      const form=document.querySelector('#question-form');
      form.onchange=e=>{if(e.target.type!=='radio')return;const i=Number(e.target.name.slice(1))-1;answers[i]=Number(e.target.value);e.target.closest('fieldset').querySelectorAll('.choice').forEach(el=>el.classList.toggle('selected',el.contains(e.target)));const n=answers.filter(x=>x!==null).length;document.querySelector('#answered').textContent=`${n}/24 응답`;document.querySelector('#progress-fill').style.width=`${n/24*100}%`;document.querySelector('.progress').setAttribute('aria-valuenow',n);};
      document.querySelector('#prev').onclick=()=>{if(step===0)intro();else{step--;questions();}window.scrollTo(0,0);};
      form.onsubmit=e=>{e.preventDefault();if(answers.slice(from,to).some(x=>x===null)){status('quiz-status','이 단계의 모든 문항에 답해 주세요.',true);return;}if(step<5){step++;questions();window.scrollTo(0,0);}else{const s=S.score(answers,ties);s.pending.length?tiePage(s.pending):finish();}};
    }
    function tiePage(pending){
      set(`${title('동점 지표 확인','두 방향이 균형을 이루고 있어요.','24문항에서 같은 수의 응답이 나온 지표만 확인합니다. 아래 선택은 유형 코드에만 반영되며 원래 점수는 50:50으로 유지됩니다.')}<form id="tie-form" class="question-list">${pending.map(d=>`<fieldset class="card question"><legend>${esc(d.name)} · ${d.key[0]}/${d.key[1]}</legend>${d.tie.map((t,i)=>`<label class="choice"><input required type="radio" name="${d.key}" value="${i===0?d.left:d.right}"><span>${esc(t)}</span></label>`).join('')}</fieldset>`).join('')}<p id="tie-status" role="status"></p><div class="actions between"><button type="button" id="tie-prev" class="btn outline">← 마지막 문항</button><button type="submit" class="btn primary">결과 보기 →</button></div></form>`);
      document.querySelector('#tie-prev').onclick=()=>{step=5;questions();};
      document.querySelector('#tie-form').onsubmit=e=>{e.preventDefault();for(const [k,v] of new FormData(e.target))ties[k]=v;finish();};
    }
    function finish(){
      if(saving)return;saving=true;
      try{const r=S.add(student,answers,ties);go('result',{id:r.id});}
      catch(e){saving=false;alert(e.message);}
    }
    intro();
  }

  // 결과: 각 축 응답 비율과 동점 자기 선택을 분리해서 보여줍니다.
  function axisBar(d,r){const n=r.counts[d.key],left=percent(n),right=100-left, chosen=r.type[D.dimensions.indexOf(d)];return `<div class="axis"><div class="between"><strong>${esc(d.name)}</strong><span class="muted">${n===3?`동점 · 자기 선택 ${chosen}`:`${chosen} 쪽 응답 ${Math.max(n,6-n)}/6`}</span></div><div class="axis-labels"><span>${d.left} ${esc(d.leftName)} <b>${left}%</b></span><span><b>${right}%</b> ${esc(d.rightName)} ${d.right}</span></div><div class="axis-track" aria-label="${d.left} ${left}%, ${d.right} ${right}%"><span style="width:${left}%"></span></div></div>`;}
  function renderResult(params){
    const rows=getRows(), id=params.get('id'), r=id?rows.find(x=>x.id===id):latest(rows);
    if(!r){set(`${title('검사 결과','나의 우화 속 주인공','검사 결과를 확인하고 상담을 시작해 보세요.')}${empty('아직 표시할 결과가 없습니다.','먼저 검사를 완료해 주세요.',button('검사 시작','quiz'))}`);return;}
    const t=D.types[r.type];
    set(`${title('검사 결과',`${r.student} 님의 ${r.round}회차 이야기`,date(r.createdAt))}<section class="result-hero"><div class="result-art" aria-hidden="true">${t.emoji}</div><div><span class="type-pill light">${r.type}</span><p class="result-caption">${esc(t.fable)}</p><h2>${esc(t.animal)}</h2><h3>${esc(t.title)}</h3><p>${esc(t.story)}</p></div></section><div class="grid two section"><article class="card"><h2>네 가지 선호 지표</h2><p class="help">각 지표 6문항의 응답 분포입니다. 심리검사의 표준 점수나 능력 비율이 아닙니다.</p>${D.dimensions.map(d=>axisBar(d,r)).join('')}</article><article class="card"><h2>나의 성향 살펴보기</h2><p>${esc(t.description)}</p><h3>상담에서 확인할 강점</h3><div class="tags">${t.strengths.map(v=>`<span>${esc(v)}</span>`).join('')}</div><h3>직업 및 교육 탐색 방향</h3><ul class="clean-list">${t.careers.map(v=>`<li>${esc(v)}</li>`).join('')}</ul><p class="help">이 분야들은 대화의 시작점입니다. 흥미, 가치, 경험, 역량과 실제 직무 조건도 함께 살펴보세요.</p></article></div><article class="card section"><p class="eyebrow">상담 대화</p><h2>함께 나눠 볼 질문</h2><ol class="talk-list">${t.questions.map(v=>`<li>${esc(v)}</li>`).join('')}</ol></article>${notice('캐릭터 연결과 강점, 직업 분야는 우화의 장면을 바탕으로 만든 창작적 해석이며 검증된 직업 적합도 진단이 아닙니다.')}<div class="actions section no-print">${button('회차 비교하기','history',{student:r.student})}${button('같은 ID로 다시 검사','quiz',{student:r.student},'btn outline')}<button id="print" class="btn ghost">결과 인쇄</button></div>`);
    document.querySelector('#print').onclick=()=>window.print();
  }

  // 회차 비교: 같은 ID의 기록만 고를 수 있게 제한합니다. 비교 지표는 백분율점 차이입니다.
  function renderHistory(params){
    let all=getRows(), selected=params.get('student')||'', aId='', bId='';
    const head=()=>`${title('검사 이력','지난 이야기와 오늘의 이야기','상담 ID별로 결과를 보관하고 같은 문항에서 나타난 응답 변화를 비교합니다.')}`;
    function paint(){
      const ids=[...new Set(all.map(r=>r.student))].sort((a,b)=>a.localeCompare(b,'ko'));if(!ids.includes(selected))selected=ids[0]||'';
      const rows=all.filter(r=>r.student===selected);
      if(!rows.some(r=>r.id===aId))aId=rows[rows.length-2]?.id||rows[0]?.id||'';
      if(!rows.some(r=>r.id===bId))bId=latest(rows)?.id||'';
      const options=(current)=>rows.map(r=>`<option value="${r.id}" ${r.id===current?'selected':''}>${r.round}회차 · ${r.type} · ${esc(date(r.createdAt))}</option>`).join('');
      set(`${head()}<div class="card history-filter"><div><label for="student-filter">상담 ID</label><select id="student-filter" ${ids.length?'':'disabled'}>${ids.length?ids.map(id=>`<option value="${esc(id)}" ${id===selected?'selected':''}>${esc(id)}</option>`).join(''):'<option>기록 없음</option>'}</select></div><div class="actions">${button('새 검사','quiz',selected?{student:selected}:{},'btn outline')}<button class="btn outline" id="export" ${all.length?'':'disabled'}>전체 백업</button><label class="btn ghost file-control" for="import" tabindex="0">백업 가져오기<input id="import" type="file" accept="application/json,.json"></label></div></div><p id="history-status" role="status" class="help"></p>${rows.length?`<section class="card section"><div class="section-head"><h2>검사 기록</h2><span class="muted">${rows.length}회</span></div><div class="table-scroll"><table><thead><tr><th>회차</th><th>검사 일시</th><th>결과</th><th>관리</th></tr></thead><tbody>${rows.slice().reverse().map(r=>`<tr><td>${r.round}회차</td><td>${esc(date(r.createdAt))}</td><td>${badge(r)} ${esc(D.types[r.type].animal)}</td><td><div class="row-actions"><a href="${esc(href('result',{id:r.id}))}">보기</a><button class="link danger" data-delete="${r.id}">삭제</button></div></td></tr>`).join('')}</tbody></table></div><p class="help">회차는 저장된 기록의 날짜순입니다. 삭제 시 순서가 다시 계산됩니다. 삭제는 현재 브라우저에만 적용됩니다.</p></section><section class="card section"><h2>두 회차 비교</h2>${rows.length>=2?`<div class="grid two"><div><label for="compare-a">기준 회차</label><select id="compare-a">${options(aId)}</select></div><div><label for="compare-b">비교 회차</label><select id="compare-b">${options(bId)}</select></div></div><div id="comparison"></div>`:'<p class="empty-small">두 회차 이상 검사하면 점수 차이를 비교할 수 있습니다.</p>'}</section>`:empty('상담 이력이 없습니다.','검사를 완료하거나 기존 백업 파일을 가져오세요.',button('검사하기','quiz'))}${notice('회차 비교는 응답 변화에 대한 대화 자료입니다. 변화는 상황, 경험, 질문 이해 등에 따라 나타날 수 있으며 성격 변화나 성장을 확정하는 근거가 아닙니다.')}`);
      document.querySelector('#student-filter').onchange=e=>{selected=e.target.value;aId=bId='';paint();};
      document.querySelectorAll('[data-delete]').forEach(el=>el.onclick=()=>{if(confirm('이 기록을 현재 브라우저에서 삭제할까요? 복구하려면 기존 백업이 필요합니다.')){try{S.remove(el.dataset.delete);all=getRows();paint();status('history-status','로컬 기록을 삭제했습니다.');}catch(e){status('history-status',e.message,true);}}});
      document.querySelector('#export').onclick=()=>{if(!confirm('모든 상담 ID와 응답이 포함된 JSON 백업을 내려받을까요? 안전한 장소에 보관하세요.'))return;const blob=new Blob([JSON.stringify({format:'aesop-career-backup-v1',records:S.list()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`aesop-career-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
      document.querySelector('#import').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>10000000)throw Error('백업 파일이 너무 큽니다.');const data=JSON.parse(await file.text());if(data.format!=='aesop-career-backup-v1'||!Array.isArray(data.records))throw Error('이 서비스의 백업 파일이 아닙니다.');if(!confirm(`${data.records.length}개 기록을 현재 브라우저에 합칠까요?`))return;const n=S.merge(data.records);all=getRows();paint();status('history-status',`${n}개 기록을 추가했습니다. 같은 기록은 중복 저장하지 않았습니다.`);}catch(err){status('history-status',err.message,true);}finally{e.target.value='';}};
      const sa=document.querySelector('#compare-a'),sb=document.querySelector('#compare-b');if(sa){sa.onchange=()=>{aId=sa.value;compare();};sb.onchange=()=>{bId=sb.value;compare();};compare();}
    }
    function compare(){
      const a=all.find(r=>r.id===aId),b=all.find(r=>r.id===bId),el=document.querySelector('#comparison');if(!el||!a||!b)return;
      if(a.id===b.id){el.innerHTML='<p class="notice">서로 다른 회차를 선택해 주세요.</p>';return;}
      if(a.version!==b.version){el.innerHTML='<p class="notice">문항 버전이 달라 점수 비교를 할 수 없습니다.</p>';return;}
      el.innerHTML=`<div class="compare-heading grid two"><div><span>기준 · ${a.round}회차</span><strong>${D.types[a.type].emoji} ${a.type} ${esc(D.types[a.type].animal)}</strong></div><div><span>비교 · ${b.round}회차</span><strong>${D.types[b.type].emoji} ${b.type} ${esc(D.types[b.type].animal)}</strong></div></div><div class="compare-axes">${D.dimensions.map((d,i)=>{const p=percent(a.counts[d.key]),q=percent(b.counts[d.key]),diff=Math.round((b.counts[d.key]-a.counts[d.key])/6*100);return `<div class="compare-axis"><div class="between"><strong>${esc(d.name)} <span class="muted">(${d.left}/${d.right})</span></strong><span class="delta">${d.left} ${diff>0?'+':''}${diff}%p</span></div><div class="compare-bar"><small>기준 ${a.type[i]} · ${p}%</small><div><span style="width:${p}%"></span></div></div><div class="compare-bar newer"><small>비교 ${b.type[i]} · ${q}%</small><div><span style="width:${q}%"></span></div></div><p class="help">${d.left} 응답: ${a.counts[d.key]}/6 → ${b.counts[d.key]}/6${a.counts[d.key]===3||b.counts[d.key]===3?' · 동점 회차는 자기 선택으로 코드 결정':''}</p></div>`;}).join('')}</div><p class="help">위 막대는 각 지표의 왼쪽 글자 선택 비율입니다. 변화량은 반올림 전 값의 차이를 반올림한 백분율점(%p)입니다.</p>`;
    }
    paint();
  }

  // 16개 도감: 범주 필터 및 상세 정보 열기.
  function renderTypes(){
    set(`${title('이솝우화 캐릭터 도감','16가지 이솝우화 캐릭터','서로 다른 성향과 가능성을 우화 속 주인공들의 모습으로 살펴보세요.')}<div class="filters" role="group" aria-label="캐릭터 필터"><button class="filter active" data-filter="all">전체</button><button class="filter" data-filter="ST">ST · 사실과 논리</button><button class="filter" data-filter="SF">SF · 사실과 사람</button><button class="filter" data-filter="NF">NF · 가능성과 가치</button><button class="filter" data-filter="NT">NT · 가능성과 논리</button></div><div id="type-grid" class="type-grid"></div><dialog id="type-dialog"><div id="type-detail"></div><form method="dialog"><button class="btn primary">닫기</button></form></dialog>${notice('우화와 각 유형의 연결은 이 서비스에서 직접 만든 창작적 비유입니다. 모든 사람은 상황에 따라 다양한 행동을 할 수 있습니다.')}`);
    function cards(group){document.querySelector('#type-grid').innerHTML=Object.values(D.types).filter(t=>group==='all'||t.code.slice(1,3)===group).map(t=>`<button class="type-card" data-type="${t.code}"><span class="type-art" aria-hidden="true">${t.emoji}</span><span class="type-pill">${t.code}</span><strong>${esc(t.animal)}</strong><span>${esc(t.title)}</span><small>${esc(t.fable)} ↗</small></button>`).join('');document.querySelectorAll('[data-type]').forEach(el=>el.onclick=()=>{const t=D.types[el.dataset.type];document.querySelector('#type-detail').innerHTML=`<p class="eyebrow">${t.code} · ${esc(t.title)}</p><h2>${t.emoji} ${esc(t.animal)}</h2><p><strong>${esc(t.fable)}</strong></p><p>${esc(t.story)}</p><p>${esc(t.description)}</p><h3>대화의 시작</h3><ul>${t.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`;document.querySelector('#type-dialog').showModal();});}
    document.querySelectorAll('[data-filter]').forEach(el=>el.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===el);b.setAttribute('aria-pressed',b===el?'true':'false');});cards(el.dataset.filter);});cards('all');
  }

  // 참고문헌: 출처에서 확인한 사실과 본 서비스의 독자적 설계를 구별합니다.
  function renderReferences(){
    const sources=[
  [
    "Myers & Briggs Foundation",
    "The Myers-Briggs Framework",
    "https://www.myersbriggs.org/my-mbti-personality-type/myers-briggs-overview/",
    "네 가지 선호 지표 E/I, S/N, T/F, J/P의 개념과 유형 코드 구성을 참고했습니다. 공식 문항이나 채점 방식은 사용하지 않았습니다."
  ],
  [
    "Myers & Briggs Foundation",
    "Personality Type and Careers",
    "https://www.myersbriggs.org/type-in-my-life/personality-type-and-careers/",
    "성격 유형은 진로 탐색 요소 중 하나이며 채용 및 선발에 사용하기 위한 도구가 아니라는 안내를 참고했습니다."
  ],
  [
    "Project Gutenberg",
    "Three hundred Aesop’s fables (George Fyler Townsend 번역)",
    "https://www.gutenberg.org/ebooks/21",
    "우화 제목과 등장 주인공, 이야기의 일부 상황을 참고했습니다. 이 사이트의 설명은 독자적인 한국어 요약 및 창작 해석입니다."
  ],
  [
    "GitHub Docs",
    "Configuring a publishing source for your GitHub Pages site",
    "https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site",
    "정적 사이트 배포 방식과 파일 구조를 참고했습니다."
  ],
  [
    "MDN Web Docs",
    "Window: localStorage",
    "https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage",
    "브라우저 출처(origin) 단위의 저장 특성 및 file: URL의 구현 차이를 참고했습니다."
  ],
  [
    "Supabase Docs",
    "Row Level Security",
    "https://supabase.com/docs/guides/database/postgres/row-level-security",
    "인증 사용자별 레코드 조회·삽입·삭제 접근 정책을 참고했습니다."
  ],
  [
    "Supabase Docs",
    "Securing your data",
    "https://supabase.com/docs/guides/database/secure-data",
    "공개 키와 비밀 키의 구분 및 RLS 설정 안내를 참고했습니다."
  ],
  [
    "Supabase Docs",
    "JavaScript: Installing",
    "https://supabase.com/docs/reference/javascript/installing",
    "선택적 클라이언트 라이브러리 로딩 방식을 참고했습니다."
  ],
  [
    "Google Fonts",
    "Nanum Gothic",
    "https://fonts.google.com/specimen/Nanum+Gothic",
    "나눔고딕 웹폰트 및 서체 정보를 참고했습니다."
  ],
  [
    "Google Search Central",
    "검색엔진 최적화 기본 가이드",
    "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
    "검색용 제목, 설명, 본문과 내부 링크를 참고했습니다."
  ],
  [
    "Google Search Central",
    "JavaScript SEO 기본 사항",
    "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics",
    "공개 페이지의 초기 HTML과 렌더링 후 제목이 일치하도록 설계했습니다."
  ],
  [
    "Google Search Central",
    "사이트맵 만들기 및 제출",
    "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap",
    "색인 대상의 절대 URL 사이트맵을 만들었습니다."
  ],
  [
    "Google Search Central",
    "noindex를 통한 색인 방지",
    "https://developers.google.com/search/docs/crawling-indexing/block-indexing",
    "개인화된 결과와 기록 관리 화면을 검색 색인에서 제외했습니다."
  ],
  [
    "Google Crawling Infrastructure",
    "robots.txt 파일 만들기",
    "https://developers.google.com/crawling/docs/robots-txt/create-robots-txt",
    "호스트 루트의 robots.txt 적용 범위를 확인했습니다."
  ],
  [
    "네이버 서치어드바이저",
    "사이트 등록 및 소유확인",
    "https://searchadvisor.naver.com/guide/faq-start-register",
    "소유 확인 후 수집·색인 현황을 확인하는 방법을 참고했습니다."
  ],
  [
    "네이버 서치어드바이저",
    "RSS 및 사이트맵 제출",
    "https://searchadvisor.naver.com/guide/request-feed",
    "검색로봇에 주요 URL을 알리는 사이트맵 제출 방법을 참고했습니다."
  ],
  [
    "Open Graph Protocol",
    "The Open Graph protocol",
    "https://ogp.me/",
    "외부 공유 제목·설명·대표 이미지·대표 URL과 이미지 크기 정보를 반영했습니다."
  ],
  [
    "Google Search Central",
    "Image sitemaps",
    "https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps",
    "메인 화면에서 사용하는 이솝우화 삽화를 이미지 사이트맵에 포함했습니다."
  ],
  [
    "Google Search Central",
    "Favicon in Search",
    "https://developers.google.com/search/docs/appearance/favicon-in-search",
    "브라우저 및 모바일 홈 화면용 아이콘 정보를 작성했습니다. 프로젝트 하위 경로의 검색 파비콘 노출은 호스트 정책에 따릅니다."
  ]
];
    set(`${title('참고문헌','검사 방식과 참고문헌','이 서비스의 참고 자료와 별도로 만든 내용을 투명하게 공개합니다.')}<div class="grid two"><article class="card"><h2>확인된 내용</h2><ul class="clean-list"><li>Myers-Briggs의 네 선호 쌍에 따른 유형 코드 구성</li><li>이솝우화에 등장하는 이야기 및 주인공</li><li>정적 웹, 브라우저 저장소, Supabase 접근제어 방식</li></ul></article><article class="card"><h2>창작 및 미검증 요소</h2><ul class="clean-list"><li>독자 제작 24개 문항과 응답 비율 산정</li><li>16개 유형과 우화 캐릭터의 연결</li><li>성향 설명, 강점, 상담 질문, 교육 및 직무 탐색 예시</li><li>AI 생성 메인 삽화</li></ul></article></div><article class="card section"><h2>채점과 회차 비교 방식</h2><p>네 지표에 각 6개 문항을 배정했습니다. 선택한 응답 수를 6으로 나눈 뒤 백분율로 보여줍니다. 3:3일 때는 추가 자기 선택을 통해 코드만 정하고 원래 응답 분포를 유지합니다. 두 회차는 동일한 문항 버전일 때만 비교합니다.</p><p>문항의 신뢰도·타당도, 유형 매핑과 직업 적합도는 검증하지 않았습니다. 정식 심리검사가 아니며 상담, 교육, 선발의 단독 판단 기준으로 사용하지 않습니다.</p></article><section class="section"><h2>공식 문서 및 원전</h2><p class="help">자료 확인일: 2026년 12월 28일</p><div class="source-list">${sources.map(s=>`<article class="card source"><p class="eyebrow">${esc(s[0])}</p><h3><a href="${esc(s[2])}" target="_blank" rel="noopener noreferrer">${esc(s[1])} ↗</a></h3><p>${esc(s[3])}</p></article>`).join('')}</div></section>`);
  }

  // 설정: 관리자 인증 후에만 수동 업로드/가져오기/원격 삭제를 허용합니다.
  function renderSettings(){
    const configured=C.configured();
    set(`${title('설정','저장 및 데이터 연결','현재 저장소와 향후 Supabase 연결을 관리합니다.')}<article class="card"><div class="section-head"><h2>로컬 저장소</h2><span class="status-dot ${S.available()?'':'off'}">${S.available()?'사용 가능':'임시 메모리'}</span></div><p>현재 브라우저에 저장된 상담 기록은 ${getRows().length}개입니다. 기기 또는 브라우저가 바뀌면 자동으로 이동하지 않습니다.</p>${button('기록 관리 및 JSON 백업','history',{},'btn outline')}</article><article class="card section"><div class="section-head"><h2>Supabase 연동</h2><span class="status-dot ${configured?'':'off'}">${configured?'설정 완료':'미연결'}</span></div>${configured?`<div id="cloud-area"><button id="cloud-connect" class="btn primary">계정 연결 확인</button></div>`:`<p>아직 클라우드에 연결되지 않았습니다. 로컬 모드에서는 서버로 검사 기록을 보내지 않습니다.</p><ol class="clean-list"><li>Supabase 프로젝트 생성 후 <code>sql/schema.sql</code> 실행</li><li>상담자 계정을 Authentication에서 생성</li><li><code>js/supabase-config.js</code>에 URL, publishable key를 입력하고 enabled를 true로 변경</li><li>배포 후 이 화면에서 상담자 로그인 및 필요한 기록만 수동 동기화</li></ol><p class="help">GitHub Pages에 secret 또는 service_role 키를 넣지 마세요. RLS 정책을 확인한 뒤 연결하세요.</p>`}<p id="cloud-status" role="status" class="help"></p></article>${notice('상담 기록은 개인 식별 정보 없이 관리하고, 공용 기기의 기록과 백업 파일을 안전하게 처리하세요. 클라우드 삭제와 로컬 삭제는 서로 독립적입니다.')}`);
    if(!configured)return;
    const area=document.querySelector('#cloud-area');
    async function connected(){try{status('cloud-status','연결 확인 중…');const u=await C.user();u?signed(u):login();status('cloud-status','');}catch(e){status('cloud-status',e.message,true);login();}}
    function login(){area.innerHTML=`<form id="login-form" class="login-form"><label for="email">상담자 이메일</label><input id="email" type="email" required autocomplete="username"><label for="password">비밀번호</label><input id="password" type="password" required autocomplete="current-password"><button class="btn primary" type="submit">로그인</button></form>`;document.querySelector('#login-form').onsubmit=async e=>{e.preventDefault();const submit=e.target.querySelector('button');submit.disabled=true;try{const u=await C.signIn(document.querySelector('#email').value,document.querySelector('#password').value);signed(u);status('cloud-status','로그인했습니다.');}catch(err){status('cloud-status',err.message,true);}finally{submit.disabled=false;}};}
    function signed(u){const rows=getRows();area.innerHTML=`<p>로그인: <strong>${esc(u.email||u.id)}</strong></p><div class="actions"><button id="upload" class="btn primary">로컬 기록 업로드</button><button id="download" class="btn outline">원격 기록 가져오기</button><button id="signout" class="btn ghost">로그아웃</button></div><div class="remote-delete"><label for="delete-id">원격에서 삭제할 기록 (로컬 목록 기준)</label><select id="delete-id" ${rows.length?'':'disabled'}>${rows.map(r=>`<option value="${r.id}">${esc(r.student)} · ${r.round}회차 · ${r.type}</option>`).join('')}</select><button id="remote-delete" class="btn danger-btn" ${rows.length?'':'disabled'}>선택 기록 원격 삭제</button></div><p class="help">업로드는 전체 로컬 기록을 대상으로 합니다. 기존 기록 ID는 덮어쓰지 않으며, 가져오기는 새 기록만 추가합니다. 원격 삭제 후에는 해당 로컬 기록도 정리하지 않으면 다시 업로드될 수 있습니다.</p>`;
      const run=(id,action)=>document.querySelector('#'+id).onclick=async()=>{const buttons=[...area.querySelectorAll('button')],states=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);try{await action();}catch(e){status('cloud-status',e.message,true);}finally{buttons.forEach((b,i)=>b.disabled=states[i]);}};
      run('upload',async()=>{const records=S.list();if(!records.length){status('cloud-status','업로드할 로컬 기록이 없습니다.');return;}if(!confirm(`${records.length}개 로컬 기록을 로그인한 상담자 계정에 업로드할까요?`))return;const n=await C.upload(records);status('cloud-status',`${n}개 기록 업로드 요청을 완료했습니다. 기존 ID는 중복 저장하지 않았습니다.`);});
      run('download',async()=>{if(!confirm('이 계정의 원격 기록을 현재 브라우저에 합칠까요?'))return;const n=S.merge(await C.download());signed(u);status('cloud-status',`${n}개 새 기록을 가져왔습니다.`);});
      run('remote-delete',async()=>{const id=document.querySelector('#delete-id').value;if(id&&confirm('선택한 기록을 Supabase에서 삭제할까요? 로컬 기록은 남아 있습니다.')){await C.remove(id);status('cloud-status','원격 삭제 요청을 완료했습니다.');}});
      run('signout',async()=>{await C.signOut();login();status('cloud-status','로그아웃했습니다.');});
    }
    document.querySelector('#cloud-connect').onclick=connected;
  }

  function render(){
    const [page,params]=route();renderNav(page);document.title=seoTitles[page];
    try{({home:renderHome,quiz:renderQuiz,result:renderResult,history:renderHistory,types:renderTypes,references:renderReferences,settings:renderSettings}[page]||renderHome)(params);}
    catch(e){set(`${empty('화면을 불러오지 못했습니다.',e.message,button('홈으로','home'))}`);console.error(e);}
    const storageNotice=document.querySelector('#storage-notice');storageNotice.hidden=S.available();
    if(!S.available())storageNotice.textContent='브라우저 저장소를 사용할 수 없습니다. 현재 화면에서만 임시 보관되며 새로고침하면 기록이 사라집니다.';
    window.scrollTo(0,0);
  }
  if(location.protocol==='file:'&&initial!=='home'){location.replace(`${base}/index.html#${initial}${location.hash?'?'+location.hash.slice(1):''}`);return;}
  // 본문 바로가기는 해시 변경에 따른 검사 초기화를 방지합니다.
  document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView();});
  window.addEventListener('hashchange',render);render();
})();
