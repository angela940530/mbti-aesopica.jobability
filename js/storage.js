/* storage.js — 독립 채점 함수 및 로컬 저장소. 서버 연결이 없어도 작동합니다. */
(function () {
  'use strict';
  const D = window.FableData;
  const KEY = 'aesop-career:records:v1';
  const memory = [];
  let available = true;
  try { localStorage.setItem(KEY + ':probe','1'); localStorage.removeItem(KEY + ':probe'); } catch (_) { available = false; }

  // 6문항 중 왼쪽 성향을 선택한 응답 수(0~6). 3:3이면 별도 자기 선택으로 유형 글자만 결정합니다.
  function score(answers, ties = {}) {
    if (!Array.isArray(answers) || answers.length !== D.questions.length || answers.some(x => x !== 0 && x !== 1)) throw Error('24개 문항에 모두 응답해 주세요.');
    const counts = Object.fromEntries(D.dimensions.map(d => [d.key, 0]));
    D.questions.forEach((q, i) => {
      const dim = D.dimensions.find(d => d.key === q.dim);
      const selected = answers[i] === 0 ? q.aLetter : (q.aLetter === dim.left ? dim.right : dim.left);
      if (selected === dim.left) counts[q.dim]++;
    });
    const pending = D.dimensions.filter(d => counts[d.key] === 3 && ![d.left,d.right].includes(ties[d.key]));
    const type = D.dimensions.map(d => counts[d.key] > 3 ? d.left : counts[d.key] < 3 ? d.right : [d.left,d.right].includes(ties[d.key]) ? ties[d.key] : 'X').join('');
    return { counts, pending, type };
  }

  // 백업 및 클라우드에서 읽은 데이터는 그대로 HTML에 넣지 않고 형식을 검증하고 재채점합니다.
  function normalize(r) {
    if (!r || typeof r !== 'object' || r.version !== D.version) throw Error('지원하지 않는 문항 버전입니다.');
    if (typeof r.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(r.id)) throw Error('기록 ID 형식이 올바르지 않습니다.');
    if (typeof r.student !== 'string' || !r.student.trim() || r.student.trim().length > 40) throw Error('상담 ID 형식이 올바르지 않습니다.');
    if (typeof r.createdAt !== 'string' || !Number.isFinite(Date.parse(r.createdAt))) throw Error('기록 날짜가 올바르지 않습니다.');
    const ties = {};
    D.dimensions.forEach(d => { if ([d.left,d.right].includes(r.ties?.[d.key])) ties[d.key] = r.ties[d.key]; });
    const s = score(r.answers, ties);
    if (s.pending.length || !D.types[s.type]) throw Error('동점 지표의 자기 선택을 완료해 주세요.');
    return { id:r.id.toLowerCase(), student:r.student.trim(), createdAt:new Date(r.createdAt).toISOString(), version:D.version, answers:r.answers.slice(), ties, counts:s.counts, type:s.type };
  }
  function list() {
    if (!available) return memory.slice();
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    let rows;
    try { rows = JSON.parse(raw); if (!Array.isArray(rows)) throw Error(); return rows.map(normalize); }
    catch (_) { throw Error('저장된 기록을 읽지 못했습니다. 브라우저 저장 데이터를 삭제하지 말고 원본을 확인해 주세요.'); }
  }
  function write(rows) {
    if (!available) { memory.splice(0, memory.length, ...rows); return; }
    try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (_) { throw Error('브라우저에 저장하지 못했습니다. 저장 공간 또는 개인정보 보호 설정을 확인해 주세요.'); }
  }
  function uuid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    const b = new Uint8Array(16); window.crypto.getRandomValues(b); b[6] = (b[6]&15)|64; b[8] = (b[8]&63)|128;
    const s = [...b].map(n => n.toString(16).padStart(2,'0')).join(''); return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`;
  }
  function add(student, answers, ties) {
    const r = normalize({ id:uuid(), student, createdAt:new Date().toISOString(), version:D.version, answers, ties });
    write([...list(),r]); return r;
  }
  function remove(id) { write(list().filter(r => r.id !== id)); }
  function merge(incoming) {
    if (!Array.isArray(incoming)) throw Error('기록 목록 형식이 올바르지 않습니다.');
    // 기존 ID와 내용이 충돌하면 조용히 덮어쓰지 않고 중단합니다.
    const rows = list(), byId = new Map(rows.map(r => [r.id,r])); let added = 0;
    incoming.map(normalize).forEach(r => {
      const old = byId.get(r.id);
      if (old && JSON.stringify(old) !== JSON.stringify(r)) throw Error('같은 기록 ID의 내용이 달라 가져오기를 중단했습니다.');
      if (!old) { byId.set(r.id,r); added++; }
    });
    write([...byId.values()]); return added;
  }
  // 회차는 같은 상담 ID의 남아 있는 기록을 날짜순으로 계산합니다.
  function rounds(rows = list()) {
    const n = new Map(); return rows.slice().sort((a,b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)).map(r => {
      const round = (n.get(r.student)||0)+1; n.set(r.student,round); return {...r,round};
    });
  }
  window.FableStore = Object.freeze({ score, normalize, list, add, remove, merge, rounds, available:()=>available, key:KEY });
})();
