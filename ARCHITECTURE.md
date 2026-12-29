# 아키텍처 기준

기존 dev 모듈 구조 우선 유지. 코드와 데이터 중복 제거, 공통 정의 단일 원천. 기존 저장 호환 및 V2 저장/DB 분리 검증 필수. 신규 프레임워크 도입은 확정되지 않았으므로 임의 전환 금지. 실제 모듈 의존성 및 저장 스키마는 U00 조사 후 기록.

## 2026-12-29 확인
main 기준 SHA 3b0cf17a36d1911b909c09474a5d4006c3dfb254. 기존 dev/index.html HTML/CSS/JS, dev/js/35_mig.js gh-mg2 v2 및 legacyMirror/migQ/백업 존재. README Supabase runs 랭킹. 루트 package.json 없음. 기존 JS 유지 권장. V2 저장 키와 원격 DB 분리 전 실제 게임 실행 금지. 배포 설정 및 전체 저장 호출 조사 필요.
