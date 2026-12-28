/* cloud.js — 선택적 Supabase 어댑터. 기본 로컬 모드에서는 네트워크 요청을 보내지 않습니다. */
(function () {
  'use strict';
  let client, loading;
  const config = window.FABLE_CLOUD_CONFIG;
  const configured = () => config.enabled === true && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(config.projectUrl) && !!config.publishableKey && !config.publishableKey.startsWith('sb_secret_');
  async function connect() {
    if (!configured()) throw Error('supabase-config.js의 URL, 공개 키, enabled 값을 확인해 주세요.');
    if (client) return client;
    if (!loading) loading = new Promise((resolve, reject) => {
      // Supabase 공식 문서의 CDN 설치 방식. 실제 연결을 요청할 때만 로드합니다.
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = () => resolve(); s.onerror = () => { loading = null; s.remove(); reject(Error('Supabase 라이브러리를 불러오지 못했습니다.')); }; document.head.append(s);
    });
    await loading; client = window.supabase.createClient(config.projectUrl,config.publishableKey); return client;
  }
  async function user() { const c = await connect(), {data,error} = await c.auth.getUser(); if (error || !data.user) return null; return data.user; }
  async function signIn(email,password) { const c = await connect(); const {data,error} = await c.auth.signInWithPassword({email,password}); if(error) throw error; return data.user; }
  async function signOut() { const c=await connect(), {error}=await c.auth.signOut(); if(error) throw error; }
  async function upload(records) {
    const c = await connect(), u = await user(); if(!u) throw Error('상담자 계정으로 로그인해 주세요.');
    if (!records.length) return 0;
    // 학생 기록은 명시적 업로드 버튼으로만 전송합니다. SQL의 소유자 제한 RLS가 적용됩니다.
    const rows = records.map(r => ({owner_id:u.id,id:r.id,student_id:r.student,created_at:r.createdAt,version:r.version,answers:r.answers,ties:r.ties,counts:r.counts,type_code:r.type}));
    const { error } = await c.from('fable_consultations').upsert(rows,{onConflict:'owner_id,id',ignoreDuplicates:true}); if(error) throw error;
    return rows.length; // 요청한 기록 수(기존 ID는 중복 삽입하지 않음)
  }
  async function download() {
    const c=await connect(),u=await user(); if(!u) throw Error('상담자 계정으로 로그인해 주세요.');
    // 기본 API 페이지 크기에 맞추어 전체 행을 반복 조회합니다.
    let rows=[]; for(let at=0;;at+=500){
      const {data,error}=await c.from('fable_consultations').select('id,student_id,created_at,version,answers,ties,counts,type_code').eq('owner_id',u.id).order('created_at').order('id').range(at,at+499);
      if(error) throw error; rows.push(...data); if(data.length<500) break;
    }
    return rows.map(r=>({id:r.id, student:r.student_id,createdAt:r.created_at,version:r.version,answers:r.answers,ties:r.ties,counts:r.counts,type:r.type_code}));
  }
  async function remove(id) {
    const c=await connect(),u=await user(); if(!u) throw Error('상담자 계정으로 로그인해 주세요.'); const {error}=await c.from('fable_consultations').delete().eq('owner_id',u.id).eq('id',id); if(error) throw error;
  }
  window.FableCloud = Object.freeze({configured,user,signIn,signOut,upload,download,remove});
})();
