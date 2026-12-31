# 강호생존기 V2 · Claude 인수인계

기준은 zeroit0124-lee/gangho의 v2-rebuild 커밋 9dca86386ea44319fb1b0b4cfa565a97ac937645 (v171). 이 커밋은 v171 게임 코드 기준점이다. 작업은 v2-rebuild 최신 HEAD에서 시작한다.

[최신 기획서](GAME_DESIGN_V2.md) · [무공 도감](MARTIAL_CATALOG_V2.md) · [인수인계 기록](HANDOVER.md) · [v171 테스트 배포 ZIP](releases/Gangho-V2-Deploy-v171.zip)

## 첫 작업
1. AGENTS.md와 CLAUDE.md를 읽고 GAME_DESIGN_V2.md를 개발 기준으로 삼는다. 구 기획 PDF는 참고용이며 공개 저장소에는 포함하지 않았다. 사용자 확정 변경은 아래 요약과 DECISIONS.md, MARTIAL_CATALOG_V2.md, HANDOVER.md 끝부분까지 확인한다. 인수인계 첫머리의 U00 기록은 과거 이력이다.
2. ROADMAP_V2.md, TASKS.md, CHANGELOG.md, TEST_REPORT.md를 대조한다. U번호가 작은 항목도 후속 수정이 있다. 최근 U04 연출 작업만으로 전체 진도를 판단하지 않는다. 미완료 항목과 구현 차이를 확인하고 중복 구현 없이 순서대로 진행한다.
3. GitHub에서 작업할 때는 v2-rebuild 최신 커밋과 이 스냅샷을 비교한다. 기존 main, 운영 데이터와 루트 index.html은 유지한다. 개발 대상은 dev/다. 기존 그래픽과 정상 동작을 보존하고 기존 함수를 우선 재사용한다.

## 최근 결정
- 장문전은 장문인이 당주를 겸한다. 장경각 인원은 배치 탭에서 관리한다. 기존 무공에는 공용 비급조각을 쓴다. 전수는 장로원에서 한다. 판 진행으로 인한 부상만 제거한다.
- 내공은 무속성에서 최초 속성 선택 시 유지하고, 정해진 속성 변경 시 초기화 경고를 표시한다. 제자 외형은 랜덤으로 유지하고 크기는 통일한다.
- 검 9종과 암기 6종에 각 3초식, 독립 공통 7개로 총 52개다. 1초식은 1번 칸 전용 기본 공격이다. 각 무공 첫 초식을 1번 칸에 허용한다. 같은 무공 3초식을 장착하면 능력치 보너스가 활성화된다. 1초식 3회 적중 특수공격은 무기별로 발동한다. 성질은 가산하고 속성무공은 추후 과제다.
- v170 원본 픽셀 검기와 회전 베기, v171 매화산개·매향추혼의 꽃잎과 유성검법의 유성 잔상 적용. dev/js/37_fx.js와 37_combat.js 참고. 범위와 판정 유지. 모든 초식에 전용 애니메이션을 새로 만든 상태는 아니다.

## 실행과 검증
- 소스 루트에서 python3 -m http.server 8000 --bind 127.0.0.1 실행 후 http://127.0.0.1:8000/dev/ 접속. 루트 / 는 운영판이므로 테스트하지 않는다.
- Python 3, Playwright, Chromium, Node.js 사용. python3 tests/u00.py 및 python3 tests/martial_audit.py 실행. 기존 검증 내역은 TEST_REPORT.md 참고.
- 별도 배포 ZIP은 압축 해제 후 루트에서 같은 서버 명령으로 실행하고 / 에 접속한다. index.html, assets/, js/, .nojekyll만 게시한다. js/03_env.js는 GH_DEV=true로 고정해 운영 서버 기능을 끄고 저장 키를 분리했다. 테스트 보상 배율이 적용된다. 운영 배포 금지.
- 재생성 시 dev/index.html, dev/assets, dev/js를 빈 배포 폴더에 복사하고 복사본 js/03_env.js의 GH_DEV를 true로 고정하고 빈 .nojekyll을 추가한다. 개발 원본은 변경하지 않는다.
- 테스트 서버는 https://zeroit0124-lee.github.io/gangho/dev/ 이며 main의 dev 폴더에서 서비스된다. 2026-12-31 사용자 승인으로 V2(ba41671)로 교체했다(main c2e166c, 이전 버전 3b0cf17). 갱신할 때는 main의 dev 폴더만 바꾸고 루트 index.html과 assets는 건드리지 않는다. looks.html은 올리지 않는다. 갱신마다 사용자 승인을 받는다.
- 기존 비공개 테스트 사이트 https://gangho-v2-test.lonebeak256.chatgpt.site/ 에 v171 반영. 별도 GitHub gangho-v2 저장소 생성은 권한 오류로 보류했다. 자동 배포 미설정. 배포 시에는 테스트 ZIP의 내용만 사용한다.
