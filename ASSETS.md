# 그래픽 기준

기존 강호생존기 무협풍, 얼굴·체형·비율·자세·카드 프레임 유지. 기존 이미지와 색상 변경 로직 우선 재사용. 머리 모양/색, 의복 모양/색 확장. 파츠 분리 가능성 확인 후 제작. 기존 캐릭터 기본 외형 유지. 신규 화풍 금지. 실제 이미지 제작 및 검증은 U05.

## V2 그래픽 제작 지시 (2026-12-29)
기존 화풍/도트/카드/로비 유지. 기존 자산 목록과 실제 크기·좌표·프레임·투명도·파일 경로를 먼저 조사하고 재사용/수정/신규로 구분. U01 성장형 무기별 단계 및 고정형 전투 재능 아이콘, U02 신규 심법/영약, U03 부모 무공 아이콘 재사용 및 개별 초식 아이콘, U04 초식/강기/비전/필살기 전투 이펙트, U05 남녀 얼굴·머리 앞뒤·의복 레이어 및 전투 도트, U17 배치 최적화, U18 누락/깨짐/성능 검증. 기존 캐릭터 외형 기본값 보존. 머리 모양/색상, 의복 모양/색상 변경 및 로비/문원/초빙/건물/전투 연동. 신규 이미지 실제 제작 전 기존 자산 규격 확인. 아이콘은 개별 투명 PNG 등 기존 규격, 이펙트는 기존 엔진 호환 프레임 시트 또는 개별 프레임. 임시 자산은 명시하고 완료로 표시하지 않는다. 무공/초식/재능 ID와 이미지 매핑 표 유지. 이미지 생성 담당 ChatGPT, 연결/검증 Codex 협업 권장.

## 12/29 실측 및 임시 연결
경로 기준 dev/assets/. 기존 무당 060a9562851e.webp 567×384 RGBA (81×64, ax38, idle/dash/atk/fin/hurt/death 6/3/6/6/1/7), 당문 44e64acadc0b.webp 325×455 RGBA (65×65, ax35, idle/walk/run/dash/atk/hurt/death 5/5/5/4/5/1/3). 좌상단 0,0 기준 열×cw, 행×ch, oy26. 얼굴·옷이 합성된 시트라 기본 얼굴/자세는 그대로 둔다.
- sj/sx/tsap은 mi_SW01 (9516e748cd56.webp 128×128 RGB), leaf/bud는 부모 아이콘 또는 mi_SW01 대체. aura/shield/reflect/swiftStep/edge/rain은 mi_IN01/02 임시 (ed5d76575bc8.webp 참조). 심법 12개는 기존 SKI 유지. 신규 전용 아이콘 미제작.
- qi_1/2/3_{속성}은 64a2c0c9f1f6/322f05c056fb/93c35a5c1a62.webp (160×160 RGBA) 임시 재사용. 42_bdef combatNames의 sword1~3, dagger1~3 및 고정형 12개는 텍스트 칩 유지. 전용 128×128 투명 PNG 필요.
- 신규 초식은 G.np 검기 및 ring 이펙트를 재사용. 전용 강기·비전·필살기 시트는 미제작. 기존 FXI/FXC 시트의 180×180, 256×256 프레임 참조.
U05 원본 얼굴·체형을 유지한 Canvas 선택형 상투/묶음, 망토/금선 임시 레이어. 독립 남녀 얼굴·머리 앞뒤·의복 원화 및 사망 동작의 별도 파츠는 미제작.

## A01 실측 자료
- [원본 경로·크기·참조 위치](asset-map/inventory.md) 운영 253개와 개발 314개를 경로별로 기록했다. 직접 참조가 확인되지 않은 26개도 보존하며 동적 호출 여부는 별도로 확인한다.
- [도감 ID 비교](asset-map/catalog.md) 기존 82개 유지, 그중 sj·ny·mh·sansam 명칭 변경. V2 추가 52개 포함 134개. cs는 초식, sim은 심법, mv는 경공, ex는 외공, aura는 강기, secret은 비전이다.
- [ChatGPT 제작 대기 아이콘](asset-map/production.md) 초식·강기·비전 10개, 영약 24개, 전투 재능 18개. 별도로 A01-06은 aura, shield, reflect, swiftStep, edge, rain 및 필살기 시트, A01-07은 위 두 시트의 기준점과 동작 순서에 맞춘 남녀 머리 앞뒤·의복·얼굴 파츠가 필요하다.
- A01-08~09는 원본 수령 후 Codex가 투명도·프레임·기준점을 대조하고 별도 WebP로 등록한 뒤 화면별로 검증한다. 해시 원본 덮어쓰기 금지. 현재 전용 파일 없음.
- 재생성은 저장소 루트에서 Chromium·Playwright·Pillow 환경으로 `python3 tests/u00.py` 후 `python3 tests/assets.py` 순서로 수행한다. 비교용 main은 3b0cf17로 고정한다.

## U05 승인 외형 적용
[승인 시트](dev/assets/u05-looks.png) 1402×1122 RGB. 기존 WebP는 보존한다. 위 두 행은 검객·암기술사 머리, 아래 두 행은 같은 순서의 의복이다. 목 기준점은 33_look.js LOOK_CELLS에 기록했다. 기본 묶음/상투/장발/땋은 머리/단발과 무복/도복/협객복/금장 장포/망토 순이다. 기존 tail과 trim은 각각 땋은 머리와 금장 장포에 대응한다.
런타임에서 시트 배경색과 부위 경계를 기준으로 머리와 의복을 분리하고 색상별 Canvas를 캐싱한다. 기본 흑발·청색 무복 조합은 기존 시트를 사용한다. 동작별 하체·무기 일부와 쓰러짐 후반은 원본 프레임을 유지한다. 얼굴과 머리 앞뒤가 완전히 분리된 프레임별 WebP 제작은 남아 있다.
2026-12-31 찌르기 검광 h_thrust: dev/assets/cdc3f5e58b53.webp, 180×62 5장, ChatGPT 생성 원본을 게임 크기로 줄여 사용. 유성·뇌전·매화는 코드에서 색만 바꾼다.
2026-12-31 h_taegeuk(241120eea82a, 208×208 6장), h_moon(cada541c17be, 120×160 4장, 아래 맞춤), h_storm(1edb98a9fe5a, 168×168 4장). ChatGPT 생성 원본을 게임 크기로 줄여 사용.
2026-12-31 암기 그림: d_arts(27aae86ccc10, 150×31, 무공마다 2장씩 12장), d_petal(568a6baf1c56), d_fog(55eb2786d2a2), d_net(6b0e9335f9bc) 각 160×160 4장. ChatGPT 생성 원본을 게임 크기로 줄여 사용.
2026-12-31 대련 배경 duel-arena.webp(1342×896). ChatGPT 생성 원본을 저장해 사용.
2026-12-31 신수 그림 raid-beasts.webp(256×256 다섯 장: 청룡·주작·기린·백호·현무), raid-orb.webp(신수의 정수 96×96). ChatGPT 생성 원본의 초록 배경을 지우고 줄여 사용.
2026-12-31 신수 문장 raid-icons.webp(192×192 다섯 장), 신수별 전장 raid-bg-dragon·bird·kirin·tiger·turtle.webp(1342×896). ChatGPT 생성 원본을 저장·가공해 사용.
2026-12-31 로비 배경 lobby-bg-p.webp(1024×1536)·lobby-bg-l.webp(1536×1024). ChatGPT 생성 원본을 저장해 사용.
2027-01-01 상점 아이콘 coin-duel·coin-raid·item-book1·item-book2·item-calmdan·item-jeol.webp(96×96). ChatGPT 생성 원본의 초록 배경을 지우고 줄여 사용.
- 천마레이드 `cm-monk·cm-sword·cm-heaven·cm-blood·cm-poison.webp`(각 256×256 6칸: 대기·걷기·준비·공격·필살·쓰러짐), `cm-fx.webp`(손바닥·주먹·비검·마기 기둥·손톱·파도): ChatGPT 생성, 2027-01-01. 비무대는 duel-arena.webp 재사용.
- 북해 `ef-north-*.webp`(몹 셋·정예·보스 각 4칸, 지형 소품 7, 얼음 기둥, 바닥 타일): ChatGPT 생성, 2027-01-01. 게임 크기로 줄여 저장.
- 남만·혈곡·독지·천산 `ef-south|blood|toxic|thunder-*.webp`(북해와 같은 구성): ChatGPT 생성, 2027-01-01. 게임 크기로 줄여 저장. 남만·혈곡·독지 바닥은 이음매를 겹쳐 360px 반복 타일로 가공.
2027-01-01 캐릭터 hero-guard·hero-bm·hero-bf·hero-head·hero-sword.webp 와 전투용 -s: ChatGPT 생성 원본의 배경을 지우고 칸을 맞춰 사용. 옛 u05-looks.png·060a9562851e·44e64acadc0b·coin-raid.webp 는 dev 에서 삭제.
2027-01-01 강호 지도 map-p(1024×1460)·map-l(1536×950)·map-sect1~4·map-farm·map-mine·map-band·map-horse·map-flag·map-btn.webp: ChatGPT 생성 원본을 화면에서 옮겨 배경을 지우고 줄여 사용.
2027-01-01 관문 gate1~3.webp: ChatGPT 생성 원본을 화면에서 옮겨 배경을 지우고 사용.
2027-01-01 한 장짜리 지도 map-p·map-l.webp 는 오픈월드 지도로 바꾸며 삭제.
2027-01-01 강호 지도: map-x-*(이름난 문파 12), gw-over-p·gw-over-l(전경), gw-mt-*(산 4), gw-sea, gw-ship.webp. ChatGPT 생성 원본을 화면에서 옮겨 배경을 지우고 줄여 사용.
2027-01-01 로비 지도 아이콘 ui_map.webp(128×127): ChatGPT 생성 원본의 배경을 지우고 줄여 사용. map-btn.webp 는 삭제.
2027-01-01 지도 임무 장소 map-cult·bounty·heart·escort, 이동 수레 map-cart, 활동 map-act-fight·mine·farm·sneak·zen·hunt: ChatGPT 생성 원본의 배경을 지우고 줄여 사용.
2027-01-01 로비 아이콘 lb-*.webp 12개(150px): ChatGPT 생성 원본의 배경을 지우고 줄여 사용. ui_map.webp·bdc776d2d9f6.webp·0f93549c33d2.webp 는 쓰지 않아 삭제.
2027-01-01 출정 배경 map-bg-road·camp·cave·mine·farm·temple(540×235): ChatGPT 생성 원본을 잘라 사용.
- 심법 13·비전 18·강기 아이콘 dev/assets/mi-n-*.webp 160×160 (GPT 2027-01-01). 전투 이펙트는 기존 시트에 색을 입혀 재사용.
- 도: hero-blade.webp(손에 쥔 도), fx-slam.webp(충격파 4장), mi-n-dm·gp·pd 계열과 비전·필살기·장비 아이콘 16개 (GPT 2027-01-01).
- 창: hero-spear.webp(손에 쥔 창), fx-dragon.webp(용 기운, 색을 입혀 재사용), mi-n-yk·yr·bs 계열과 비전·필살기·장비 아이콘 16개 (GPT 2027-01-01).
산지 = map-act-farm, 옛 유적 = map-act-zen, 마을 = map-farm 임시 사용. GPT 그림 대기: 산지, 옛 유적, 교류 표시.
무극검법 아이콘 4개(무극검·무극파·무극귀일·무극만상)는 글자 아이콘 임시 사용. GPT 그림 대기.
심법 아이콘 4개(태을심결·만독신공·제왕신공·천마신공)는 글자 아이콘 임시 사용. GPT 그림 대기.
글자 아이콘 임시 사용(GPT 대기): 육합검법·독침술·칠독표·오독장 초식 12, 비전 4. 독 암기 이펙트는 은침·독표 그림에 색을 입혀 씀. 오독문 문파 그림은 사천당가 그림(map-sect tang) 사용.
GPT 대기: 손에 든 봉·대부, 봉·대부 장비 아이콘, 봉법·부법 초식 24와 비전 8, 오독심결(글자 아이콘 임시 사용).
GPT 대기: 권법·장법 초식 18과 비전 6, 필살기 진천권무, 권갑 3(글자 아이콘 임시 사용). 권장은 빈손으로 그린다.
GPT 대기: 문파 검법 다섯의 초식 15와 비전 5(글자 아이콘 임시 사용).
GPT 대기: 문파 도·창·권장 다섯의 초식 15와 비전 5, 문파 설립 화면 무기 아이콘의 권장(글자 임시 사용).
GPT 대기: 해남 초식 6과 비전 2, 경공 표풍신법·팔진보 아이콘.
GPT 대기: 혈마도법·무영비도·녹림부법·파랑곤법의 초식 12와 비전 4.
