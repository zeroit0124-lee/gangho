# 아키텍처 기준

기존 dev 모듈 구조 우선 유지. 코드와 데이터 중복 제거, 공통 정의 단일 원천. 기존 저장 호환 및 V2 저장/DB 분리 검증 필수. 신규 프레임워크 도입은 확정되지 않았으므로 임의 전환 금지. 실제 모듈 의존성 및 저장 스키마는 U00 조사 후 기록.

## 2026-12-29 확인
main 기준 SHA 3b0cf17a36d1911b909c09474a5d4006c3dfb254. 기존 dev/index.html HTML/CSS/JS, dev/js/35_mig.js gh-mg2 v2 및 legacyMirror/migQ/백업 존재. README Supabase runs 랭킹. 루트 package.json 없음. 기존 JS 유지 권장. V2 저장 키와 원격 DB 분리 전 실제 게임 실행 금지. 배포 설정 및 전체 저장 호출 조사 필요.

## U00 저장 및 통신 경계 (cd8b9f5)
- 운영 index.html은 자체 store와 Supabase 설정을 포함한다. dev/index.html은 02_defs의 store → 03_env의 경로 검사 및 키 변환 → 20_net의 SB_ON → 도메인 모듈 → 90_main과 99_test 순으로 로드한다. /dev/ 밖으로 dev 파일만 복사하면 서버가 켜질 수 있다.
- /dev/에서 store.get/set/del은 gh-를 ghdev-로 바꾼다. 31_disc의 DISC.load/save는 gh-mg2와 35_mig의 호환 처리, 32_sect는 gh-sect2를 사용한다. 40_ui의 SYNCK는 sect2, mg2, aexp, best, geum, gold, mg, scroll, sect, nick을 동기화 대상으로 둔다. pin은 여기에 포함되지 않는다.
- 직접 localStorage 접근은 store 이외에 32_sect의 시간 보정 gh-soff 쓰기(SB_ON 검사 후), 99_test의 ghdev- 초기화다. 같은 출처의 기존 dev 데이터와는 키를 공유하므로 별도 localhost 포트와 새 브라우저 컨텍스트를 사용한다. 운영 데이터 복사 금지.
- 20_net의 sbFetch는 순위 조회, ghRpc는 gh_submit, gh_now, gh_login, gh_save, gh_claim에 사용한다. 40_ui의 별도 fetch는 로컬 음원용이다. /dev/는 SB_ON=false이나 저수준 요청 함수 자체에 차단 장치는 없다. tests/u00.py는 /dev/ 로컬 GET만 통과시키고 외부 글꼴도 차단한다. 별도 서버 DB를 프로비저닝하지 않는다.
- 저장소 내 배포 워크플로 없음. 외부 배포 설정과 서버 SQL은 검증 범위 밖이다.

## U01 호환 저장
기존 DISC.save와 packMg2를 사용한다. REALM은 경지 상한·이름·배율·저항의 원천이며 경계 레벨에서만 q.rlm 돌파 기록을 우선한다. q.trainingCount는 다음 선택 점수까지의 진행(0~2), q.pt는 미사용 점수다. q.tal2 앞 두 칸은 일반, q.inherited는 후천 한 칸이다. 구버전 tal2[2]와 life 단일 값도 읽는다. 전수 시 일반 재능을 덮어쓰지 않는다. 진화는 advanceTalent로 해당 칸만 교체하고 호출자가 DISC.save를 수행한다.
