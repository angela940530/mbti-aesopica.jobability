-- 우화의 숲 / Supabase PostgreSQL 초기 스키마
-- 실행 위치: Supabase 프로젝트 > SQL Editor > New query
-- 첫 설치용입니다. 기존 이름이 같은 테이블이 있으면 백업 및 스키마 검토 후 실행하세요.
-- 공개 프론트엔드에서는 publishable/anon 키만 사용하고 secret/service_role 키는 사용하지 않습니다.

BEGIN;

-- 상담자 계정(owner_id)별로 기록을 분리합니다. 학생 실명이나 연락처는 수집하지 않습니다.
CREATE TABLE IF NOT EXISTS public.fable_consultations (
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  id uuid NOT NULL,
  student_id text NOT NULL CHECK (char_length(btrim(student_id)) BETWEEN 1 AND 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  version text NOT NULL CHECK (version = 'fable-24-v1'),
  answers jsonb NOT NULL CHECK (
    CASE WHEN jsonb_typeof(answers) = 'array' THEN
      jsonb_array_length(answers) = 24 AND answers <@ '[0,1]'::jsonb
    ELSE false END
  ),
  -- 동점 자기 선택은 응답 분포와 구분하여 저장합니다.
  ties jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (
    jsonb_typeof(ties) = 'object'
    AND (ties - ARRAY['EI','SN','TF','JP']) = '{}'::jsonb
    AND (NOT (ties ? 'EI') OR ties->>'EI' IN ('E','I'))
    AND (NOT (ties ? 'SN') OR ties->>'SN' IN ('S','N'))
    AND (NOT (ties ? 'TF') OR ties->>'TF' IN ('T','F'))
    AND (NOT (ties ? 'JP') OR ties->>'JP' IN ('J','P'))
  ),
  -- 각 지표의 왼쪽 선택 개수(0~6). 클라이언트 가져오기 시 원본 응답으로 재계산합니다.
  counts jsonb NOT NULL CHECK (
    jsonb_typeof(counts) = 'object'
    AND (counts - ARRAY['EI','SN','TF','JP']) = '{}'::jsonb
    AND counts ?& ARRAY['EI','SN','TF','JP']
    AND (counts->'EI') IN ('0'::jsonb,'1'::jsonb,'2'::jsonb,'3'::jsonb,'4'::jsonb,'5'::jsonb,'6'::jsonb)
    AND (counts->'SN') IN ('0'::jsonb,'1'::jsonb,'2'::jsonb,'3'::jsonb,'4'::jsonb,'5'::jsonb,'6'::jsonb)
    AND (counts->'TF') IN ('0'::jsonb,'1'::jsonb,'2'::jsonb,'3'::jsonb,'4'::jsonb,'5'::jsonb,'6'::jsonb)
    AND (counts->'JP') IN ('0'::jsonb,'1'::jsonb,'2'::jsonb,'3'::jsonb,'4'::jsonb,'5'::jsonb,'6'::jsonb)
  ),
  type_code text NOT NULL CHECK (type_code ~ '^[EI][SN][TF][JP]$'),
  PRIMARY KEY (owner_id, id)
);

-- 상담 ID별 날짜순 검색 및 회차 비교에 사용할 인덱스입니다.
CREATE INDEX IF NOT EXISTS fable_consultations_student_time_idx
  ON public.fable_consultations (owner_id, student_id, created_at DESC);

COMMENT ON TABLE public.fable_consultations IS '우화의 숲 상담용 응답 및 결과. 상담자별 분리 저장.';
COMMENT ON COLUMN public.fable_consultations.counts IS 'EI/SN/TF/JP별 왼쪽 선호 선택 수 (0~6). 표준 심리검사 점수가 아님.';

-- 익명 접근 차단: 로그인된 상담자도 자기 레코드만 접근할 수 있습니다.
ALTER TABLE public.fable_consultations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.fable_consultations FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.fable_consultations TO authenticated;

-- 재실행 시 동일 정책을 다시 정의합니다. 기존 상담 기록 자체는 삭제하지 않습니다.
DROP POLICY IF EXISTS fable_owner_select ON public.fable_consultations;
CREATE POLICY fable_owner_select ON public.fable_consultations
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS fable_owner_insert ON public.fable_consultations;
CREATE POLICY fable_owner_insert ON public.fable_consultations
  FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS fable_owner_delete ON public.fable_consultations;
CREATE POLICY fable_owner_delete ON public.fable_consultations
  FOR DELETE TO authenticated USING ((SELECT auth.uid()) = owner_id);

-- UPDATE 권한은 의도적으로 부여하지 않습니다. 현재 앱은 기록을 수정하지 않고
-- 기존 owner_id + id는 중복 업로드를 건너뜁니다(INSERT ... ON CONFLICT DO NOTHING).
COMMIT;

-- 설치 확인용 (SQL Editor에서 읽기 전용으로 실행)
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE tablename = 'fable_consultations';
-- SELECT policyname, cmd, roles, qual, with_check FROM pg_policies WHERE tablename = 'fable_consultations';
-- 실제 운영 전에 서로 다른 상담자 테스트 계정으로 타 계정 데이터 접근 불가를 확인하세요.
