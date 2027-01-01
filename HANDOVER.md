**V2 개발 시작** · [Claude 인수인계 및 테스트 배포 안내](00_START_HERE.md)

# 인수인계

2026-12-29 / U00 / ChatGPT

v2-rebuild 생성 확인, AGENTS.md 등록 성공. 게임 코드 변경 없음. 최종 기획 원문 대조 및 문서 완성, 기존 코드 기준 테스트, 개발 저장소 분리 검증이 남아 있다. U01 착수 금지 until U00 완료.

## 최신 상태 2026-12-29
GAME_DESIGN_V2.md 포함 11개 문서 등록 완료. main 대비 게임 코드 변경 없음 확인. U00 남은 작업: 전체 저장/DB 호출 조사, 격리 환경과 실제 브라우저 테스트, 세부 명세 확인. Codex/Claude 인수 시 U00 선점 담당 변경 기록 후 진행. U01 아직 착수 금지.

## Codex 인수 후 최신 상태
U00 저장·통신 조사와 격리 브라우저 회귀 검증 완료. ARCHITECTURE 및 TEST_REPORT 참조. 로컬 전용으로 유지. 원본 강호생존기_문파운영_최종수정안.pdf 미확보. 원문 대조 또는 사용자 세부 결정 후 U00 종료 및 U01 선점. 게임 코드 변경 없음.
U01 대조 결과: 32_sect의 DMAXLV=30, discGain→lvGrow, 35_mig의 3단계 REALM 및 jl의 기존 q.lg 합산, 39_munwon의 성장 표시, 47_cave의 RLM_CAP, rlmOf, BRK_COST와 brkRate를 함께 확인한다. 기존 비용은 Lv10/20 두 단계만 있고 확률은 공통 계산이다. Lv30/40 비용과 공통 확률 적용 여부, 기존 q.lg 보존 정책을 확인하기 전에 수치나 저장값을 바꾸지 않는다.
U00 종료. 첨부 PDF 대조 완료. 47c8b56 기준 U01은 전투 재능도 포함한다. 앞선 원문 대기 기록을 대체한다.

## U01 완료 후 인수인계
U00 원문 대조와 U01 구현·검증 완료. 다음은 U02 내공·심법·영약이다. 시작 전 TASKS 선점 및 최신 원격 확인. 47_cave.js의 brkBlock에 내공 10/20/40년 조건과 미소모 검증을 연결한다. 현재는 기존 대환단 선택 및 DECISIONS의 비용을 사용한다. U04는 P.resist를 실제 플레이어 상태이상 판정에 연결하고 전투 재능 효과를 검증한다. U09는 폐관 완료 시 advanceTalent의 호출 조건·확률을 연결한다. 도감과 데이터 정의는 39_munwon 및 42_bdef에 있다. 회귀 명령은 python3 tests/u00.py.

## Codex 실행 지시 — 2026-12-29 최신 (이전 인수인계보다 우선)
사용자는 확정 기획에 대한 반복 질문 없이 순차 개발을 승인했다. v2-rebuild 최신 HEAD에서 AGENTS.md, GAME_DESIGN_V2.md, ROADMAP_V2.md, TASKS.md, ARCHITECTURE.md, ASSETS.md, DECISIONS.md, TEST_REPORT.md를 먼저 읽는다. 12/27 PDF는 참고 원본이며 12/29 최신 명세가 우선한다. 이미 확정된 사항을 이전 PDF 근거로 다시 묻지 않는다. 최신 전투 재능 명세(커밋 47c8b563c8c3186531752de2f39d89ab5f608cec): 무기별 성장형 검술소질→검재→검신, 암기소질→암기기재→암기종사, 기존 개성 진화 재사용, 폐관 완료 확률 진화, 육감 등 고정형 12종, 체질 관련 개성 진화만 제거, 선천 체질/절맥 유지. 성질별 재능 및 별도 경험치 금지. 명칭/수치/확률 초안은 설정 데이터로 분리하고 임시값으로 테스트하되 확정값으로 표시하지 않는다. 기존 코드 우선 조사, 중복 개발 금지, 기존 그래픽 유지. U00 저장/DB 격리 및 실행 검증 완료 후 U01~U18 순차 진행. main 및 기존 배포 변경 금지. 작업 선점 및 테스트 결과, 변경 기록, 인수인계 갱신. 실제 미확정 사항 중 진행을 막는 충돌만 모아 질문하고 나머지는 가역적인 기본값으로 진행한다. 테스트 미실행을 성공으로 기록하지 않는다.

U02 내공 축적과 심법 계열 고정, 영약·돌파 연동 U03 dev/js 무공 도감·슬롯·모집·저장 모듈.

## 그래픽 작업 추가 지시 (2026-12-29)
ASSETS.md 최신 제작 목록을 따른다. 캐릭터뿐 아니라 무공·초식·재능·비전 아이콘 및 전투 이펙트까지 개발 단계별 자산 작업을 포함한다. 기존 자산 재사용 우선, 신규 제작이 필요한 실제 ID/파일 규격/참조 이미지 목록을 인수인계에 기록한다. 이미지 미제작 상태를 완료 처리하지 말고, 임시 매핑은 명시한다. 기존 시작화면/로비 화풍 유지.

U03 15칸 장착표·초식 묶음·공통 초식 및 도감 확장. 초식5 Lv40·추가 초식명은 임시값. 비전 연구는 U08 연동. U04 dev/js 전투·조합·재능·사냥터·보상.

U04 100파·등급 보상·재능·상극 판정 적용. 전용 그래픽과 영구 손상 수치는 후속. U05 dev/js 외형·카드 및 ASSETS.

U05 머리·의복 모양과 색상 연결. 원화·개별 파츠 미완료, 기존 시트에 임시 레이어 사용. U06 dev/js 건물·배치·직책 모듈.

U06 장경각·협의당 개방 순서, 부관 50% 배치와 장문인 효율 연동. 대련·레이드 본체 미구현. U07 dev/js 연무장·숙련.

U07 교관의 동일 무공 숙련 보너스 및 교관 없는 기본 수련 검증. U08 dev/js 장경각·연구·강화.

U08 묶음·단독 초식 무작위 연구와 강화 및 S 비전 조건. 비용은 임시값. U09 dev/js 폐관·재능 진화.

U09 폐관 완료 시 성장형 재능 한 단계 진화, 고정형·체질 유지. 10%·5% 임시 적용. U10 dev/js 초빙관·후보·영입.

U10 기존 확률·보장과 정원 유지, 일반·금자 단건 및 금자 10인 후보 저장·뒤집기·영입·파문. U11 dev/js 의약당·부상·치료.

U11 의약당 금자 1 즉시 치료와 부상·주화입마 독립 검증. U12 dev/js 장로원·전수·잠금·직위.

U12  장로 직위 이동, 전수 내공 합산 및 장로원 시술·잠금·가속 연결. 체질 변환 풀 임시. U13 dev/js 생산·수확 모듈.

U13 전장·철광·약전 운영 표시와 12시간 생산 상한, 백년삼왕 수확 검증. U14 dev/js 협의당·표국 임무.

U14 협의당·표국의 임무별 자동 배치와 수동 확인, 중복 파견·수령 방지. U15 dev/js 병기방·강화·장비.

U15 강화 초기 잠금과 세 장비 부위 제작·분해·판매 회귀 검증. U16 dev/js 경제·임무·우편·장보도.

U16 미수령 보상 우편 만료 방지, 장보도 조각·보물 찾기·상급 영약 연동. 지급률 임시. U17 dev/index.html·dev/js 화면 대응 및 성능.

U17 외형 캐시, 15칸 화면·초빙 후보·임무 표시 개선. U18 dev/js·tests 통합 검증, 자산 점검·회귀 수정.

## A01 병행 그래픽 작업 지시 (2026-12-29)
기존 U00~U18 개발을 중단하거나 U00으로 되돌리지 않는다. 별도 A01 작업으로 병행한다. A01-01 기존 이미지 및 연결 ID 전수 조사; A01-02 최신 V2 도감과 대조하여 명칭/분류 변경 매핑; A01-03 유지/재사용/수정/신규/사용 제외 목록 확정; A01-04 누락 무공·초식 아이콘; A01-05 성장형·고정형 재능 아이콘; A01-06 강기·비전·전투 이펙트; A01-07 캐릭터 외형 레이어 및 애니메이션; A01-08 개별 WebP 파일과 ID 매핑; A01-09 게임 연동 및 출력 테스트. 기존 해시 파일 경로 및 원본 보존, 기존 화풍/프레임 규격 유지. Codex는 현재 개발을 계속하면서 실제 최신 코드와 도감 기반 자산 목록(기존 경로, 기존 ID/명칭, V2 ID/명칭, 처리 유형, 규격, 상태)을 ASSETS.md 또는 별도 매핑 파일에 기록하고 ChatGPT 제작 대상만 명확히 분리한다. 이미지 없는 기능은 명시된 임시 매핑으로 개발 가능; 완성 자산부터 교체. 실제 바이너리 등록과 연동은 Codex 담당, ChatGPT는 이미지 제작 담당. 기존 작업 선점 및 변경 충돌 방지 규칙 준수. 미제작/미검증 자산 완료 처리 금지. main 및 기존 배포 변경 금지.

## U18 1차 통합 검사 후 인계
U00~U17 변경을 합친 dev에서 U18 가속 검증 통과. TEST_REPORT.md 범위에 한한다. 100파 실시간 플레이와 경제·전투 밸런스 및 실기기 검증은 남아 있다. 기존 dev 대련·상점은 준비 중이고 신수레이드 본체도 연결되지 않았다. 영구 손상은 COMBAT_CFG의 임시 5%를 적용했다. DECISIONS.md의 가역 설정을 유지한다.
A01은 ASSETS.md와 asset-map/ 참조. 원본 567개 경로 중 직접 참조 미확인 26개의 동적 사용 여부 확인 필요. 신규 52개 아이콘 및 독립 외형·이펙트 원화 미수령. 수령 시 전용 WebP 연결과 화면별 검증을 진행한다. main 병합 및 배포 없음.

## U05/A01-07 승인 시안 후속
dev/looks.html에서 외형 비교 가능. 게임 내 문원 → 제자 초상화에서 변경 및 저장한다. ASSETS.md U05 승인 외형 적용 항목 참조. 임시 도형은 교체했다. 쓰러짐 후반에는 기존 염색 시트가 나오며 공격 중 무기·옷 경계를 추가 검수해야 한다. 시안 전체 PNG를 사용하므로 A01 개별 투명 WebP 및 모든 동작 전용 파츠 완료로 처리하지 않는다.

## 사용자 제공 장문전 Lv5 화면 기준 수정
f985fcb의 44_blds.js에 옛 통합 배치가 남아 있었다. 43_sectui.js의 buildingTabs와 buildingStaff, 44_blds.js의 bodyMain을 기준으로 확인한다. 직위 관리는 mwOpen('pos')를 재사용한다. 연무장 교관 1명과 수련생 최대 3명 적용. 기존 연무장은 첫 교관을 유지하고 초과 인원은 배치에서 해제한다. 장경각·폐관동 교관은 부관 자리가 비었을 때 이관한다. 제자 명단은 유지한다. 미연동 대련·신수레이드, 개별 효과·경제 밸런스 전체 검증은 남았다. 새 단계 착수 보류.

## U10 초빙관 사용자 제보 후속
기존 후보 카드는 아래 설명만 토글했다. 기본 시트 요청 차단 시 기본 흑발·청색 무복 초상화가 빈칸이 되는 경로도 재현했다. 사용자의 실제 네트워크 원인은 미확인. 01_assets, 33_look, 39_munwon 쿼리 버전 139. 초빙관 검증은 python3 -B tests/recruit.py와 python3 tests/u00.py를 함께 실행한다. 문파 최초 창설 시 자동 입문 카드는 기존 상태창 연결을 유지한다.

## U06 장문전 직위 확정
사용자 확정으로 장문인의 당주 겸임을 적용한다. 기존 별도 당주 유지 기록은 폐기한다. DISC.head()가 장문전 담당자이며 별도 배치·직위 관리 이동 없이 장문전 직위에서 직접 처리한다. 다른 건물의 당주와 부관은 유지한다. tests/hall.py로 기존 저장 이관과 임명·교체·해임을 검사한다.

## U06~U15 건물 효과 재검증
장문전 겸임 규칙 유지. 다른 건물은 roleSum으로 장문인·당주 각 100%, 부관 50% 적용하고 동일 인물 중복 제외. 연무장 교관은 trainBonus 별도 계산. 장경각·협의당 고정 장문인 가산 제거. tests/buildings.py는 격리한 개발 저장에서 수확·연구·시술·수련과 5개 동시 작업의 저장 복원 및 수령을 확인한다. 실제 장시간 대기와 전체 직책 조합은 미검증.

## U05/U10 최근 영입과 외형
초빙관의 미결 후보는 1명 또는 10명 기준 유지. 결정이 끝난 후 최근 영입은 1명만 표시하며 예전 두 명 저장도 읽는다. 첫 문파 창설 인원과 제자 명단은 유지한다. 외형 시트 LOOK_CELLS는 각 머리와 옷의 목 중심 좌표로 개별 보정했다. 목 근처 짙은 픽셀은 배경 제거 대상에서 제외한다.

## U08 장경각 화면
당주·부관·연구 제자와 자동 배치는 배치 탭에서만 관리한다. 연구 탭의 빈칸에서 무공 묶음 선택 후 연구 버튼으로 미습득 초식 하나를 무작위로 익힌다. 완료 묶음은 도감을 연다. 제자별 조각·숙련 작업은 연구 탭에서 대상을 변경할 수 있다. 기존 제자 배치 저장과 조각 비용, 강화 규칙 유지.

## U12 장로원
전수는 기존 문원 전수 화면 유지. 벌모세수에서 증상이 있는 제자 옆 빈칸 선택 → 조건에 맞는 시술자 선택 → 시술 확인 → 무료 완료 또는 금자 가속 확인. 주화입마만 있으면 절정·20년·8시간, 절맥 포함 시 초절정(Lv41)·30년·24시간 및 체질 변환. 기존 calm/wash 저장 호환. 절맥 판정은 기존 blockedMeridian을 사용하며 별도의 절맥 발생 규칙을 추가하지 않았다.

## U18 개발판 성능 점검
첫 화면과 캐릭터 자료를 우선 읽고 load 후 전투 자료를 준비한다. 출전 시 prepareBattle의 동일한 Promise를 기다린다. 일반·보스 스프라이트는 방향과 피격에 따라 처음 사용한 프레임을 보관한다. 장문전·제자원 이외 건물 탭 이동은 현재 헤더를 유지하며 실제 변경 작업은 기존 sectRender를 사용한다. 성능 재측정은 개발용 로컬 서버에서 python3 tests/performance.py 'http://localhost:3000/dev/?test=1' 실행. ready는 load와 캐릭터 자료 완료 시점, play는 장경각 탭 전환 10회를 포함한 전투 시작 시점이다. FPS는 첫 3초의 화면 갱신 빈도이며 고밀도 후반 전투와 실제 휴대폰은 별도 검증이 필요하다.

## U08·U13~15 일반 비급 조각 및 배치
이전 장경각 빈칸 선택 기록은 유형 필터와 무공별 행으로 대체. 행낭 gh-scroll이 단일 잔액이다. 기존 전용 조각은 DISC 로드 시 mergeScroll에서 합산한다. 장경각 일반 조각 생산과 숙련 연구는 유지. S.studies는 무공 연구 예약이며 완료 시 자동 습득한다. 전투, 협행, 보물지도에도 일반 조각 지급. 자동 배치와 출발은 같은 임무 카드 안에서 분리. 협행 재출발은 동일한 미사용 게시판 임무가 필요하다. 생산·제작 일반 제자 수는 SLOTS에서 1/2/3으로 통일.

U02 문원 상태창 초상화 오른쪽 자질 아래에 속성 원형 아이콘, 내공 연수, 자연 상한과 축적 안내 표시 완료. 성장 규칙 유지.
U02 후속 완료. 내공 옆 자연 상한 표시를 현재 경지로 교체하고 상단 중복 제거. 상한 계산 유지.

U02 심법 계열 고정 해제 완료. 무속성에서 첫 선택 및 같은 속성은 내공 유지. 다른 속성(무속성 복귀 포함)은 확인 후 0년. 해제는 속성과 내공 유지.

U03 일반 44종 등급 정리, 비전 5종 유지, 필살기 2종 별도 탭과 Lv.30 안내 적용. 조정 기준과 연구 비용은 MARTIAL_CATALOG_V2.md 참조.

U03/U04 어검술 절세. 초식 26종 쾌·중·환은 활성 초식당 속도·위력·범위에 각각 3%씩 합산하는 임시 기준. 극은 미정. MARTIAL_CATALOG_V2.md 동작·판정표 참조.

U04 삼재검법, 낙엽비화, 매화산개, 단월검강 효과 분리 및 비검·암기 연출 보완. MARTIAL_CATALOG_V2.md 전투 화면 참조.

U05 제자 외형 무작위 색상 유지, 초빙·문원 카드 및 미리보기 크기와 발끝 정렬, 얼굴 피부색 보정 완료.

U01 상태창 재능 칸에서 도감 버튼 제거, 문원 열람 재능 탭으로 이동.

U03/U04 삼재검법·비도술 주무공 3종 조합 및 1초식 3회 적중 추가 공격 완료. U00 테스트 설정 건설된 건물 무료 최대 승급 추가. 미건설과 신규 공사 제외.
U03 무공 선택 중복 제목 제거 및 화면 낭독용 레이블 유지.
U01 선천·성격·재능 분리. 제자·후보 성격 13종 균등 부여 및 저장. 효과 미연결.
U01 문원 상단 상태·직위·제자목록·열람. 장로원 전수 탭에서 스승·제자 선택 및 확인.
U05/U01 판 종료 시 신규 부상 제거. 기존 부상·협행·돌파·시술·주화입마 유지. 제자 상태창 성격을 별도 칸에서 이름 옆으로 이동.
U03/U04 공격무공 22종 각 3초식, 주무공 3회 적중 특수공격. 비도술 구 조합 유지. 신규 40초식 효과·피해·연출은 1차 테스트 기준. 조합표 MARTIAL_CATALOG_V2.md 참조.
U03/U04 최신 기준. 검 10·암기 6 묶음, 독립 공통 6개로 54초식. 무기 3회 적중은 주무공과 무관. 세트는 능력치만 부여한다. 현 초식 무속성, 성질 1~2개 가산. 공통 파생형 자동 통합. 수치와 새 연출은 1차 확인용. MARTIAL_CATALOG_V2.md 참고.
U03/U04 초식1 전 무공 16종 허용. 공통 6개 및 장경각형 보조 초식 선택. 새 아이콘 54개와 검광·투척 연출. 기존 범위·판정 유지. MARTIAL_CATALOG_V2.md 참고.
U04 v170 dev/js/37_fx.js의 bladeFrame은 계열별 채색을 캐시한다. 10_battle에서 3타 적중 시 기본 잔상을 생략한다. 테스트 사이트 /preview/arts170.html에서 20개 장면 비교 가능.
U04 v171 37_fx.js의 plumDrift와 meteor 사용. /preview/arts171.html 전투 장면 5개 반복 재생.
v171 개발 인수인계는 00_START_HERE.md에서 시작한다. releases ZIP은 테스트 전용이다.

## 2026-12-31 Claude 인계
U02/U04 심법 속성 특징을 34_csdef SIM_TRAIT·simTrait와 36_loadout ldRecalc에 연결했다. 검증은 python3 -B tests/inner_traits.py. 시험 저장에 제자를 직접 넣을 때는 eq에 v:2와 legacyMirror를 적용한다. 빠지면 이관 과정에서 심법이 토납법으로 돌아간다.
아래 두 건은 2026-12-31 사용자 승인으로 반영했다(속성 체질의 심법 기준, 12-28 승인값 3건). 끝부분 기록 참조.
이미지 제작은 GPT 담당이며 Claude는 새 그림을 만들지 않는다.

U01 성격 13종 효과 연결 완료. 원문은 Claude Doc 「강호생존기 문파 운영 기획서」 성격 표(https://claude.ai/artifact/WZSx3Hb9Kmgw6owKK4Wo5E)이며 저장소에는 옮겨지지 않았던 내용이다. 수치와 문구는 35_mig PERSONALITY, 건물 효율은 42_bdef workMul·trainMul. 검증은 python3 -B tests/personality.py. 제자 수치를 비교하는 시험은 성격을 고정한다. 저장소에 없는 규칙은 미정으로 적기 전에 위 원문을 먼저 확인한다.

U01/U04/U06 재능 점검 완료. 등록 재능 35종은 모두 연결돼 있었고, 효과가 없던 속성 체질을 장착 심법 속성 기준으로 살렸다. tests/talents.py가 재능과 체질을 하나씩 켜고 꺼서 값 변화를 확인한다. 새 재능을 추가하면 이 시험의 목록 검사가 실패하므로 효과 시험도 함께 넣는다. 전투 밸런스 비교는 python3 -B tests/balance.py [저장소 경로] [반복 수].
다음 과제: 난이도. 자동 플레이에서 평균 세팅이 3등급 100파를 모두 깨고 최대 세팅은 5등급도 모두 깬다. 목표(평균 2~3등급 도전, 최대도 5등급은 어렵게)보다 쉽다. 적 체력·공격 배율은 사용자 결정 전 변경하지 않는다. 만독불침의 중독 면역은 중독을 쓰는 적이 추가될 때 연결한다.
U00 2026-12-31 사용자 승인으로 테스트 서버(/gangho/dev/)를 V2 ba41671로 교체. 절차와 되돌릴 기준은 00_START_HERE.md 참조.
U14 표국 건물 삭제. 호위 코드는 47_pyo.js를 재사용하며 저장 위치 S.pyo와 시험용 이름은 유지했다. 칸은 qbSlots 하나로 센다. 검증은 python3 -B tests/escort.py. 저장 구조를 바꿔 테스트 저장을 비워야 할 때는 03_env의 DEV_SAVE만 올린다. 다음 과제는 난이도 조정이다.
U10 초빙관 후보 카드는 39_munwon offerRow, 빈칸은 emptyOffer. rc.last는 쓰지 않으며 읽을 때 지운다. 다음 과제는 난이도 조정이다.
U01/U10 무기 맞춤은 42_bdef fitWeapon. rollDisc가 부르며, 체질을 나중에 바꾸는 창설 제자는 한 번 더 부른다. 무기 체질을 추가할 때는 fx에 sword 또는 dagger를 넣으면 talWeapon이 읽는다. 다음 과제는 난이도 조정이다.
U02 배치 칸은 위쪽 정렬이고 빈칸·잠김 표시는 카드와 같은 크기다. 기본 호법 초상도 drawDiscPortrait로 그려 투명 여백을 뺀 키에 맞춘다. 테스트 서버(main의 dev)에는 아직 올리지 않았다.
U08 47_lib의 lib2는 이제 조각 생산만 한다. libDone은 저장에 남은 숙련 연구를 완료 처리하는 용도로만 남아 있다. ff6a3bc(배치 칸 크기)와 이 변경은 테스트 서버(main의 dev)에 아직 올리지 않았다.
U02 카드 틀은 .gcard::before가 --frame 그림으로 그린다. 장식 높이만큼 위로 늘리는 값은 기재 5.4%, 천재 12.6%다. 새 등급 틀을 받으면 이 값만 맞춘다. ff6a3bc 이후 변경은 테스트 서버에 아직 올리지 않았다.
U06/U07 당주 건물 목록은 42_bdef DANG_B, 장문전 배치 화면은 44_blds chiefBoard다. 폐관 개방과 레벨은 47_cave caveLv(연무장 Lv5 미만이면 0)를 쓴다. 당주 재능은 chiefHas, 일꾼은 wkList. S.deputy와 S.kyo는 불러올 때 지운다. 폐관동 그림 파일은 남겨 두었다. 다음 과제는 난이도 조정이며 생산·효율 감소를 함께 본다.
U06 정원 식은 42_bdef dormCap(10 + Lv×2/3). 겸할 수 없는 자리는 21개다.
U06 파견 가능 여부는 42_bdef qbCan 하나로 판정한다(호위도 같음). 자리를 비우는 상태는 seatOff(폐관·시술), 수련이 멈추는 상태는 trnOff다. 칸이 열리는 레벨은 seatLv로 읽는다. 다음 과제는 난이도 조정이다.
U02/U07 추가 내공은 47_cave caveQiGain. 옛 폐관(q.mis)에는 적용하지 않는다.
U04 기본 베기 검광 배치는 37_fx drawBlade의 BLADE_EDGE(원본 프레임별 칼날 끝 x)를 기준으로 한다. h_cres 그림을 바꾸면 이 값도 다시 잰다.
U03/U04 1초식 분류는 34_csdef BASIC, 옮긴 효과는 MOVED(초식→원래 효과)다. 옮긴 초식의 def.fx로 P.tjh 등 기존 효과 변수를 켜고 byId에도 원래 이름으로 등록한다. 베기 범위는 SLASH, 찌르기는 37_combat thrustMain이다.
U03/U04 어검술 비검은 37_combat flySwords와 FLY_HIT. 옛 ygs2·ygs3은 retiredBase가 ygs로 합친다. 기본 무당 호법도 어검술을 쓰므로 비검 피해가 줄었다. 난이도 조정 때 초반 세기를 확인한다.
U06/U13 장원의 건물 키는 bank다. 생산 종류는 42_bdef WORK(bank 은자·herb 약초·mine 철광)이며 일꾼 S.wk와 생산량 표 LV_ANCH는 이 키를 그대로 쓴다. 레벨은 workLv, 소속 건물은 homeB로 읽는다. S.lv.herb·mine은 없다. 옛 저장 이전은 estateMerge, 화면과 수확은 47_prod bodyEstate·estateHarvest다. 약전·철광 그림은 쓰지 않지만 파일은 남겼다.
U06/U10 객잔의 건물 키는 inn이다. S.lv.dorm은 없고 정원은 dormCap(S.lv.inn)으로 계산한다. 탭은 buildingView.inn(inn 모집, cap 정원), 옛 저장 이전은 42_bdef innMerge다.
U06/U08 연구 칸(S.lib2, post=lib)은 없다. 옛 저장은 47_lib libRetire가 비우고 남은 숙련 연구를 완료한다. 조각은 libTotal, 동시 연구 수는 libN이다. 협행·호위의 직책 효과는 42_bdef missionEff(보낸 제자)로 계산한다. 일꾼 기본 효과는 WK_UP이다.
U14 협의당 일괄 파견은 44_blds missionSendAll, 게시판 장수는 42_bdef QB_CARDS다. qbAutoSend(true)는 인원을 남은 칸에 고르게 나누고, 인자가 없으면 「모두 다시 보내기」용으로 직전 인원을 쓴다.
U14 게시판 카드 S.qb.cards에는 협행(QB_DEF)과 호위(PYO_DEF) 키가 함께 들어간다. 공통 정의는 msDef, 경지 검사는 qbFit이다. pyoStart도 게시판 카드가 있어야 하고 카드를 쓴다.
U13 장원 은자 표는 42_bdef LV_ANCH.bank.gold다. 난이도·경제 재측정 때 협의당 수입과 함께 본다.
U12 장로 자리 순서는 S.elder=[대장로, 내전, 외전]이고 정의는 47_elder ELD_SEAT, 값은 eldVal(i)다. 임명 규칙은 35_mig appointBlock·seatLeave·appointAsk, 장문전 칸은 44_blds chiefBoard다. 의사당의 건물 키는 quest다.
U02/U06 문파 맵의 그림과 터 좌표는 43_sectui SV_MAP(그림 픽셀 기준)이고 배치는 svLayout이다. 그림을 바꾸면 src·w·h·safe·at만 고친다.
U09 제약은 46_run PILLS·pillMake, 영단은 DAN·danMid·brewStart(칸, 삼왕)·brewClaim이다. 단로 저장은 {sz:"dan",root,until}이고 옛 low·mid는 영약으로 처리한다. 철방의 건물 키는 arm이다.
U15 제작 종류는 47_arm ARM_KIND(n 일반, s 특수), 확률은 armHi(46_run DAN.mid 공용), 확정 횟수는 S.arm.miss다. 45_bag EQ_CRAFT는 분해·팔기 기준값으로만 쓴다.
U15 장비 수치는 45_bag EQ_ROLL(범위)·EQ_BASE(it.v 없는 장비)·EQ_NAME이고 굴린 값은 it.v다. 전투는 eqpFx → 36_loadout P.eqAtk·dmgTake → 10_battle damage. 특수제작 잠금은 47_arm SPEC_ENABLED다. 무기 보너스가 상한 밖으로 나갔으므로 난이도 재측정에 포함한다.
U02 임명 판은 44_blds chiefBoard·chiefSec 하나를 장문전과 문원(39_munwon mwPosition)이 함께 쓴다. 배치 시트는 43_sectui asgHost·asgRefresh가 열린 화면에 맞춰 붙고 다시 그린다.
U09/U15 확률은 42_bdef LV_ANCH.craft·craftOdds·craftRoll 하나를 철방(armOdds)과 의약당(danOdds)이 함께 쓴다. 새 규칙으로 시작한 것은 f:1, 연속 실패 횟수는 S.arm.bad·S.elix.bad다. brewClaim·armClaim은 실패 때 {fail,back}을 돌려준다.
U04 전투 재능 수치를 바꾸려면 COMBAT_CFG만 고치면 설명도 함께 바뀐다.
U03 닫기 단추는 38_equipui equipPick의 pickX다.
U02 천고기재 무지개는 index.html .gcard.g-godk::after 하나이고, 천재 틀 그림(--frame)을 마스크로 써서 테두리만 물들인다.
U18 난이도 측정은 tests/balance_levels.py. 소요검·태극혜검 3초식이 급격한 상승의 주원인으로 보인다. 무공 피해와 등급 배율은 사용자 결정 전 변경하지 않는다.
U18/U03 찌르기 모양과 횟수는 34_csdef THRUST, 판정은 37_combat triHit·thrustOne, 그림은 37_fx drawThrust다. 켜졌다 쉬는 초식은 PULSE에 넣으면 csUpdate가 처리한다. 매화검법은 3등급에서 다른 찌르기보다 강하므로 무공 편차 조정에서 먼저 본다.
U18/U03 찌르기 그림은 01_assets FXA.h_thrust, 그리기는 37_fx drawThrust, 색은 THR_TINT다. 그림을 바꾸면 THR_TIP(끝 위치)과 THR_HALF(손 쪽 반폭)를 맞춘다.
U18/U03 매화산개 꽃잎은 37_fx petalStorm·PETALS(32_sect SIMG.fx_mh에서 오린 좌표)다. 다음 무공 조정은 태극혜검(3초식)이 우선이다.
U18/U03 태극회류 수치는 34_csdef TJ·tjR, 그림은 37_fx drawTaegeuk. 계열 색은 BLADE_TINT. sfx의 at은 장마다 시작 비율이다. martial_audit이 sfx에 쓰인 그림 이름이 실제로 있는지 검사한다.
U18/U03 날아가는 암기는 37_fx artDart(DART_IX 순서), 범위 그림은 areaArt. 지망산개의 그물은 장식이고 판정은 비도 12자루다.
U18/U03 1초식 검 이펙트의 진하기와 크기는 37_fx MAIN_FX 하나로 조절한다. 태극회류 진하기는 drawTaegeuk이다.
U16/U18 테스트 육성 도구는 99_test의 devMaxDisc·devOpenArts·devMaxStudy·devLib이고 GH_DEV일 때만 정의된다. 다음 작업은 대련이며 규칙 제안은 승인 전이다.
U16 대련은 dev/js/49_duel.js 하나. duelStat이 36_loadout 계산을 빌리고, duelPlay가 결과를 먼저 저장한 뒤 같은 씨앗으로 화면을 보여 준다. 신수레이드는 duelNew/duelStepB를 재사용한다. 유저 대련·주간 순위는 서버 승인 전.
U16 대련 순위는 49_duel duelNext·duelAtRank·duelBot·duelWeek. 상대 기록은 {name, lv, at}이고 duelTeam이 전투 값으로 바꾼다. 유저 배치도 같은 모양으로 넣는다. 서버 단계에서는 테스트용 표 분리와 능력치 조작 검증이 필요하다.
U16 대련 서버는 docs/server/duel_dev.sql(미적용)·duel_dev.test.mjs. 운영 gh_submit에는 p_ver 인자가 없어 V2 랭킹 전송이 실패하므로 운영 반영 전에 고쳐야 한다.
U16 다음은 게임 연결이다. 주소 https://renvllubxbrgznnwvpmn.supabase.co, publishable 키만 쓴다. 테스트 서버(GH_DEV)에서만 연결하고 실패하면 기기 안의 임의 문파 대련으로 돈다.
U16 dev/js/49_duelnet.js: netSync(열 때 맞춤)·netPut(배치)·duelPlayNet(대련)·netClaim(보상)·duelSnap/duelClean(기록). 로컬 주소에서는 ?duelnet=1일 때만 연결한다. 전투 계산을 바꾸면 옛 방어 기록의 다시 보기는 결과가 달라질 수 있어 저장된 승패를 표시한다.
U06/U16 신수레이드는 dev/js/50_raid.js. 전투는 49_duel의 duelStepB가 B.raid일 때 raidStep·raidState를 부른다. 배치 판은 duelPlace를 대련과 함께 쓰고 배치는 S.duel.raid에 둔다. 다음은 명품 제작 열기(47_arm, 정수 20개 제안), 그다음 주간 피해량 순위(서버 승인 필요).
U15/U16 명품제작은 47_arm ARM_KIND.m(g가 있으면 등급 고정·실패 없음). 다음은 신수레이드 주간 피해량 순위이며 서버 SQL 승인이 필요하다.
U16 신수별 그림은 50_raid의 raidIcon(로비 단추)·raidBg(전장, 볼 때 받음). 전장 바닥이 37%부터라 49_duel duelDraw에서 1.17배로 키워 맞춘다.
U06 금분세수는 35_mig heroRetire(저장 pos.out[자리]). 은퇴한 자리는 비울 수 없다(seatHeld). U16 주간 순위는 docs/server/RAID_SERVER.md를 읽고 승인된 뒤 50_raid에 연결한다.
U16 레이드 순위는 51_raidnet. 서버가 준 씨앗·배치로 raidPlay(rnd,s)를 계산하고 raid_end로 보낸다. 서버가 안 되거나 신수를 바꾼 테스트 상태면 순위 없이 진행한다.
U17 로비 배치는 41_lobby lobbyBuild와 index.html 끝의 「로비 재정리」 CSS. 세로 왼쪽 줄은 .pzRail(임무·행낭·명인록). 이름표(lzWho·pzWho)는 숨겨 두고 초상 아래 이름으로 대신한다.
U17 임무 보상은 48_quest msClaim에서만 준다(M.rdy = 이뤘지만 안 받은 스토리). 일일·주간의 안 받은 보상은 msLeft가 우편으로 보낸다. 공지는 52_notice NOTICE 맨 위에 새 id로 더한다. 로비 행낭은 45_bag bagRender(#bagM). ChatGPT 그림을 나눠 저장할 때는 화면 px과 zoom 좌표의 비율(1920/1568)을 확인한다.
U16 상점은 53_shop SHOP 표 한 곳(구매 기록 S.shop.b, 코인 S.coin). U17 명인록은 54_rank이고 테스트 서버에서만 옛 20_net 화면을 대신한다. 운영에 올릴 때는 계정 확인을 바꾼 SQL이 따로 필요하다. 다음은 천마레이드(신승·검황·천마·혈마·독마, 무공 5개씩, 직접 조종, 비무대).
U16 천마레이드는 55_cheonma 한 파일(표 CM·CM_F, 무공 CM_A, 모양 cmZ)이고, 전투 파일에는 G.cm 일 때의 연결만 있다. 판이 시작되면 G.cm 이 있고 newGame 이 지운다. 결과는 showOver→cmEnd 로 갈라져 전투 점수·일일 임무·숙련과 섞이지 않는다. 저장은 S.cm(day·n·foe·last·open·st·first·beat).
U16 상태이상은 56_status 한 파일: 표 ST, 약 ST_CURE, 거는 적 ST_FOE·등급 확률 ST_GRADE. 걸기 stAdd, 매 걸음 stTick, 상태는 P.st. 새 적이나 무공은 stAdd(종류)만 부른다. 천마레이드 무공은 모양에 st 를 적는다. 옛 보스 장판의 1초 둔화(P.slowLeft)는 1등급에서도 그대로다.
U15 강화 표는 45_bag EN_T 한 곳(성공률·재료), 등급 한계 EN_CAP. 규칙은 47_arm enhRate·enhBlock·enhDo. 실패 횟수는 장비의 it.ef 이고 성공하면 지운다. ENH_ENABLED 는 없앴다.
U16 거리 견제는 55_cheonma CM.far(거리·시간)와 CM_FAR(상대별 끌어당김 pull·상태이상 st), 함수 cmFar·cmDrag.
U16 정예 사냥터는 57_field 한 파일(설정 EF_SET, 곳마다 EF). 전투 중 G.ef={id,st}. 등급 배율을 읽을 때는 GRADE_* 대신 gMul('hp'|'atk'|'rew'), 마지막 파는 waveMax(). 저장은 S.ef(open·st·day·n)와 gh-hunt·gh-eg. 그림은 고를 때 efLoad 로 늦게 받는다.
U16 정예 사냥터 다섯 곳 완성(dev/js/57_field.js 의 EF 표). 남만·혈곡·독지·천산의 특산 개수·확률은 사용자가 그대로 승인(2027-01-01).
U16 무공 강화는 SECT.d.mup={job,bad}, 함수 mupStart/mupClaim/mupRush(dev/js/47_lib.js). study()는 연구만 맡는다.
2027-01-01 캐릭터 그림: dev/js/33_look.js 의 HERO_M(좌표)·heroPaint 가 로비·초상·전투를 모두 그린다. 큰 그림 hero-*.webp, 전투용 hero-*-s.webp. 성별은 look.sex(없으면 무기로 정함). 옛 u05-looks.png 와 도트 시트는 지웠다.
비전 칸 수는 34_csdef.js SECRET_N. 옛 저장은 35_mig.js 가 앞의 두 개만 남긴다. 코인은 coinOf().n 하나(옛 duel·raid 는 1:1 합산, 옛 우편 cduel·craid 도 그대로 받음).
마음 수행(QB_DEF.heart, solo): 돌아오면 q.perNew 에 새 성격이 담기고 문파 화면의 perAsk 가 묻는다. 자동 파견에서는 빠진다.
로비 단추 열림은 41_lobby.js LB_OPEN, 「새」 표시 기록은 gh-lbseen. 일반 사냥터 적 비중은 10_battle.js HUNT_MOB, 평균 체력은 huntHp 로 맞춘다.
2027-01-01 강호 지도: dev/js/47_map.js(함수 이름은 gMap…, 행낭의 보물 지도 mapOpen·mapDrops 와 다르다). 저장은 SECT.d.map. 상태 이름 postOf 'map'(출정 중)은 협행처럼 당주·장로·수련과 겸한다. 그림 좌표는 GMAP_ART(세로 p, 가로 l).
초상: 전신은 그린 그림의 가운데를 재서 맞추고, 얼굴 초상은 머리 위 여백을 맞춘다(33_look drawDiscPortrait). 천마레이드 둥근 초상의 자리는 55_cheonma CM_FACE.
2027-01-01 관문: 건물이 10곳이 됐다(BKEYS 'gate', 당주 없음). 방어 배치는 asg 칸이 아니라 SECT.d.gate.def 를 쓰며 다른 자리와 겸한다. 습격 계획·판정은 gMapTick 안에서 gateTick·gatePlan 을 부른다. 문파 전경의 건물별 크기는 SV_MAP 에 건물 키로 적는다(가로 gate 150).
2027-01-01 오픈월드 지도: 47_world.js 가 땅·자리·끌기를, 47_map.js 가 터와 팀을 맡는다. 터의 spot 은 [x, y] 칸 좌표, 문파는 1000+자리 번호. 한 장짜리 지도의 옛 저장(숫자 spot)은 gMapTick 이 옮긴다. 내 자리는 SECT.d.map.lot(서버가 정하면 그것). 약탈 서버 함수는 loot_dev.sql, 게임은 LNET 으로 연결하고 실패하면 임의 문파로 돈다.
2027-01-01 문파 자리: 43_sectui fdForm → gMapChoose → fdFound(name, wpn, lot). 고른 자리는 SECT.d.map.lot, 아직이면 gwChosen() 이 거짓이고 gwHome() 은 임시 자리를 돌려준다.
2027-01-01 지역 지도: 위의 「한 변 160칸·자리 400곳」은 지역 14곳(GW_REG, 자리 = 지역×49+칸, 모두 686)으로 바뀌었다. 좌표는 세계 전체에서 이어지고 gwV.reg 가 지금 보는 지역(null = 전경). 강과 바다는 gwWater, 자리의 쓰임은 gwPlan. 이름난 문파는 GW_SECT 에만 고치면 대련 순위 이름도 따라간다.
2027-01-01 로비 지도 단추는 #pzMap(세로, pzRail)·#lzMap(가로). 시험도 이 이름을 쓴다.
2027-01-01 가로 로비 자리는 index.html 마지막 스타일 묶음 「가로 로비 자리」 한 곳에서 정한다. 옛 명인록 판(.lzpanel)은 숨김, 새 단추 #lzRankB.
2027-01-01 main 90af096 에 dev 반영(사용자 승인). loot_dev.sql 은 gangho-dev 에 적용, 함수 8개 본문이 저장소와 같음을 확인. 운영 서버는 미적용.
2027-01-01 협행·호위 보내기는 gMapStart(장소, 제자, rnd, 팀) 하나다. qbStart·pyoStart·게시판 함수는 없앴고 S.qb.run·S.pyo 는 옛 진행분을 받는 용도로만 남았다. 임무 종류의 비중은 42_bdef msPool.
2027-01-01 로비 아이콘은 41_lobby LBMENU·LBACT·LBSYS, 자리는 index.html 「로비 아이콘: 네 묶음」. 상점 단추 이름은 #lzShop·#pzShop.
2027-01-01 출정 화면은 47_mission.js. 돌아온 팀은 gMapTick 이 gMapClaim 을 불러 우편(src map, run=출정 번호)과 S.map.log 를 남긴다. 우편의 현철은 iron(hy 는 금창약).
2027-01-01 main 6c3dd94 에 dev 반영(사용자 승인): 로비 아이콘, 의사당 두 팀·지도 임무, 출정 화면·우편 보상.
2027-01-01 자동 배치 규칙의 시험은 tests/auto.py(무작위 배치에서 단추를 눌러 빠지는 사람이 없는지). 새 자동 배치를 만들면 그 목록 A 에 넣는다.
2027-01-01 main 1436b9d 에 dev 반영(사용자 승인): 장원 자동 배치, 자동 배치 수정.
2027-01-01 사용자 「맵이 동작 안 하는 것 같다」: 기능 오류는 재현되지 않음. 보낸 뒤 팀이 화면 밖에 있던 것과 땅 캔버스가 쌓이던 것을 고침. 정확한 증상은 사용자에게 확인 중.
2027-01-01 main 865c12f 에 dev 반영(사용자 승인): 강호 지도 보낸 팀 따라가기·메모리 제한.
2027-01-01 화면 겹침 순서: #sectM 55, #missM 56, #gdM 57. 건물 화면 위에 여는 새 창은 55보다 커야 한다.
2027-01-01 main eeae214 에 dev 반영(사용자 승인): 의사당 진행 보기 가려짐 수정.
2027-01-01 세로 무공 고르기 화면: 초식 칸이면 초식 5칸, 나머지 칸이면 외공~비전 7칸만 위에 보인다(CSS만, @container stage portrait 의 .dual.pick).
2027-01-01 습격은 산채 한 곳(gate.raid.id)에서 온다. gateLair·gateHunt 로 그곳과 토벌하러 간 팀을 찾는다. 규칙과 수치는 바꾸지 않음.
2027-01-01 main b29ace8 에 dev 반영(사용자 승인): 무공 칸, 습격 산채 표시, 화면 배치 정리.
2027-01-01 심법 고유 효과와 비전의 전투 처리는 dev/js/58_secret.js, 값은 34_csdef 의 SIM_UNI·SECRET. 처치 효과는 G.secQ 에 세웠다가 처리한다(kill 안에서 목록을 훑지 않는다). 새 비전 이펙트는 secThird 에 한 줄로 더한다.
2027-01-01 main e2c990d 에 dev 반영(사용자 승인): 심법 24종·비전무공 18종.
2027-01-01 도의 전투 처리는 dev/js/59_blade.js, 값은 34_csdef 의 WPN·CHOP·FORMS·SECRET. 새 무기를 더할 때는 WPN 에 한 줄 더하고 WPN_K 를 쓰는 곳을 따른다(sectOf 는 근접·암기 전투 계열). 명인록 도 부문은 docs/server/rank_blade_dev.sql 을 테스트 서버에 적용해야 서버에 기록된다(승인 대기, 그전에는 기기 기록만).
2027-01-01 main 1b451c0 에 dev 반영(사용자 승인): 도, 심법 이름. 테스트용 DB(gangho-dev)에 명인록 도 부문 적용(rank_blade_dev, 함수 본문의 무기 목록만 바꾸는 방식, 결과는 rank_blade_dev.sql 과 같음). 앞의 「승인 대기」를 대체한다.
2027-01-01 창의 전투 처리는 dev/js/60_spear.js, 값은 34_csdef 의 THRUST·FORMS·SPEAR_PEN. 방어력은 10_battle 의 EN_DEF(적마다 e.def), 관통은 P.pen 또는 공격원 src.pen. 대부의 방어력 감소는 e.def 를 낮추는 방식으로 붙이면 된다. 명인록 창 부문은 docs/server/rank_spear_dev.sql 을 테스트 서버에 적용해야 서버에 기록된다(승인 대기).
2027-01-01 main 1a2fabf 에 dev 반영(사용자 승인): 강적 방어력, 창. 테스트용 DB 명인록 창 부문 적용(rank_spear_dev). 공격 간격은 rawCd(무공 고유)와 swingCd(사거리 보정 포함)로 나뉜다.
2027-01-01 main 45e614c 에 dev 반영(사용자 승인): 검 특색, 공격 속도 보정, 대련 균형, 심법 이름. 문파의 길과 성향은 dev/js/61_path.js. 연구 가능은 pathOpen, 보이는지는 pathSeen 으로 판단한다. 새 무기를 WPN 에 더하면 창설 화면에 저절로 나오므로 PATH_TXT 에 설명 한 줄을 더한다. 새 이름난 문파는 GW_SECT 맨 뒤와 SIDE_OF 에 더한다.
2027-01-02 main dev = 97c1dab(길·성향·새 문파·건물 표시). U19 완료(개발 브랜치, 배포 대기). dev/js/62_trade.js 가 교류·조각·우호도를 맡는다. 새 문파 무공을 만들면 SECT_ART 에 더한다. 산지·유적·교류 그림은 있는 그림을 임시로 씀(GPT 그림 필요). 다음: 전투 깨달음과 기본 절세 개방 → 마 속성과 심법 → 문파 침공(Lv20, 우호도 50 이상 지원).
2027-01-02 main dev = 49f4993 (무공교류·3팀·정원 확대 반영, 사용자 승인 01:47).
