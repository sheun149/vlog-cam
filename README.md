# 브이로그 스튜디오 (VLOG STUDIO)

영상과 사진을 잘라 이어 붙여 자막·날짜 스탬프·내장 연주곡·필터를 얹고, 한 편의 9:16 세로 영상으로 내보내는 **프로 편집기 PWA**입니다.
v3 시안(CapCut Pro · VN 스타일 순수 블랙 플랫 UI)을 그대로 구현했고, 외부 CDN·외부 라이브러리 없이 `index.html` 단일 파일 + 로컬 폰트·샘플 컷으로 동작합니다.

> 기존 '브이로그 카메라'(촬영 중심)에서 **편집 중심**으로 리뉴얼했습니다. 편집 화면이 첫 화면이고, 촬영(카메라) 기능은 넣지 않았습니다.

## 파일 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 앱 전체 (화면·스타일·로직 내장) |
| `manifest.json` | PWA 매니페스트 (이름: 브이로그 스튜디오, 테마 `#000000`) |
| `sw.js` | 서비스 워커 — 캐시 `vlogcam-2026-12-26-v6` (HTML 네트워크 우선 + HTTP 캐시 무시 · 자산 캐시 우선 · 오래된 캐시 자동 삭제) |
| `favicon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | 앱 아이콘 (1안 PNG) |
| `assets/fonts/PretendardVariable.woff2` | Pretendard 가변 폰트 |
| `assets/clips/*.jpg` | 샘플 컷 사진 5장 (756×1344, 9:16) |
| `assets/clips/sample-*.mp4` | 샘플 컷 영상 3개 (H.264, 540×960, 12초·12초·14초) — 구간 자르기 체험용 |

## 화면 구성 (v3 시안 그대로)

### 모바일 390×844
- **슬림 헤더(48px)**: `✕`(프로젝트 보관함) · 프로젝트 제목 · `1080p ▾`(4K/1080p/720p) · 흰색 `내보내기`
- **9:16 미리보기**: 순수 블랙 위 실제 영상/사진, 날짜 스탬프 + 자막, 회전·화면 맞춤·필터·미세 줌인 실시간 반영
- **컨트롤 바(44px)**: `00:00.0 / 00:13.0` · ▶/⏸ · 실행취소/다시실행(실제 Undo/Redo) · 전체 화면
- **멀티트랙 타임라인(고정 중앙 Playhead, 150px)**: 시간 눈금 · 메인 필름스트립(선택 컷 흰 아웃라인 + 양쪽 트림 핸들, 컷 경계 전환 버튼, 끝 `+` 타일) · BGM 파형 바 + `+ 오디오` · 자막 클립 바 + `+ 텍스트`
- **선택 기반 하단 도크(60px, 6칸)**:
  - 기본: `편집 · 오디오 · 텍스트 · 스탬프 · 필터 · 회전`
  - 영상 컷 선택: `구간 자르기 · 회전 · 또 추가 · 필터 · 복제 · 삭제`
  - 사진 컷 선택: `길이 · 움직임 · 회전 · 필터 · 복제 · 삭제`
- **슬라이드 드로어 시트**: 열리면 타임라인·도크가 접히고 미리보기가 줄어듦

### 데스크톱 1280×800 (2단 편집기)
- 좌측 도구 레일(56px) + 중앙 미리보기/컨트롤 + 하단 타임라인(940px) + 우측 속성 인스펙터(340px)
- 인스펙터: 프로젝트 요약 · 선택한 컷(썸네일·메타·6개 편집 타일·앞으로/뒤로 이동) · 내보내기 설정 · `내보내기`
- 시트는 우측 360px 드로어로 열림

## 실제 동작 (시뮬레이션 없음)

- **내 영상·사진 추가**: `<label class="btn-primary file-btn">` 버튼 전체를 덮는 `<input type="file" accept="image/*,video/*" multiple>` — 아이폰 사진 보관함/파일 앱에서 여러 개 선택 가능. 사진은 3.0초 기본, 영상은 원본 전체 길이로 추가되고 썸네일 자동 생성. 선택한 파일은 **바이트를 먼저 새 Blob 복사본으로 읽은 뒤** `input.value`를 비우고(아이폰 Safari/WKWebView에서 파일 핸들이 무효화되지 않도록), 이미지는 한 번만 디코드 + 6초 시간 제한(`createImageBitmap` 2차 시도), 보관함(IndexedDB) 저장이 실패하면 복사본으로 재시도하고 실패 사유를 토스트로 안내
- **첫 화면**: 빈 프로젝트에서 `내 영상·사진 추가` + `샘플로 체험하기`(사진 2 + 영상 3 = 13.0초, v3 시안과 동일한 5컷) 버튼
- **구간 자르기(영상)**: 시트에서 12프레임 실제 필름스트립(원본 영상에서 추출) 핸들 드래그로 시작/끝 조절, `1초·2초·3초` 미니 버튼, 타임라인 선택 컷의 좌우 핸들로도 조절, `이 구간 또 추가하기`(같은 영상의 다른 구간을 다음 컷으로), `또 추가`·`복제`
- **사진 노출 시간**: `1·2·3·5초` 세그먼트 + `0.5~10초` 슬라이더·직접 입력(16px), `미세 줌인` 스위치(움직임 시트에서 줌인/줌아웃/없음), `전체 사진 적용`
- **회전 & 화면 맞춤**: 영상·사진 모두 `0° → 90° → 180° → 270°` + `화면 맞춤(contain) / 꽉 채움(cover)`. 미리보기(DOM)와 내보내기(Canvas)가 같은 계산식(`mediaBox`)을 사용해 결과가 동일
- **컷 편집**: 좌/우 이동(프로젝트 시트 `컷 순서`, 데스크톱 인스펙터), 복제, 삭제, Undo/Redo(최대 60단계 — 삭제한 컷의 원본 파일도 되돌림), 재생/일시정지, 타임라인 스크럽(고정 중앙 Playhead)
- **자막**: 입력(16px), 위치 하단/중앙/상단, 표시할 컷 선택, ON/OFF — 미리보기·내보내기 동일 스타일
- **날짜 스탬프**: ON/OFF, 날짜 선택(input type=date), 형식 3종(`'26 12 21` · `2026.12.21` · `12.21`)
- **배경 음악**: Web Audio API 실시간 합성 연주곡 10곡(미리듣기 ▶ 지원), `배경 음악 없음`, BGM 볼륨·원음 볼륨 0~100% 믹서, 배경 음악 끄기. 미리보기 재생 시 실제로 들리며, 내보내기에도 원음·BGM이 믹싱됨
- **필터**: 원본 · 코닥 웜 · 후지 쿨 · 흑백 (모든 컷에 적용, 미리보기 CSS와 Canvas `ctx.filter` 동일 값)
- **전환**: 컷 경계 전환 버튼 또는 프로젝트 시트 스위치로 크로스페이드 0.35초 ON/OFF — 미리보기에서는 경계 앞뒤 컷이 겹쳐 페이드, 내보내기는 직전 프레임 스냅샷을 페이드
- **내보내기**: Canvas + Web Audio(`MediaStreamDestination`) + `MediaRecorder` 실제 녹화. 해상도 `4K(2160×3840) · 1080p(1080×1920) · 720p(720×1280)`, `30/60fps`, 예상 용량 표시, 진행률 실시간 표시, 완성 후 결과 영상 재생·`저장`(다운로드)·`공유`(`navigator.share` 지원 시). **MP4 우선, 미지원 브라우저는 WebM 폴백**
- **프로젝트 보관함**: IndexedDB `shardee-vlog-db`(버전 1, `projects`·`clips` 스토어) 유지. 새 프로젝트 만들기·전환·삭제(두 번 확인)·이름 변경, 모든 편집 자동 저장, 새로고침 후 복원
- **구버전(v2 '브이로그 카메라') 데이터 하위 호환**: 같은 DB의 예전 프로젝트·클립을 그대로 열고, `trimStart/dur → inT/outT/srcDur`, 필터·BGM·볼륨·크로스페이드·스탬프 형식·자막(캡션)을 v3 설정으로 옮겨옴

## iOS(iPhone Safari · 홈 화면 PWA) 기준

- `viewport-fit=cover`, `100dvh`(미지원 시 `100vh` 폴백), `env(safe-area-inset-top/bottom)` 적용
- 미리보기 `<video>`에 `playsinline` · `webkit-playsinline`, 입력칸·숫자·날짜 입력 `font-size 16px`(포커스 확대 방지)
- 헤더·컨트롤·도크·핸들 등 터치 영역 44px 이상
- 페이지 안에 안드로이드 전용 문구 없음
- 서비스 워커 캐시 버전 `vlogcam-2026-12-26-v6` — 예전 캐시(`vlogcam-2026-12-25-v5`·`vlogcam-2026-12-25-v4`·`vlogcam-2026-12-21-v3` 등)는 활성화 시 자동 삭제. 화면(HTML)은 `cache: 'no-store'` 네트워크 우선이라 새로 배포하면 첫 새로고침에 바로 반영
- 사진·영상 선택(`change`) 시 `input.value`를 읽기 전에 비우지 않고 `addFiles`가 끝난 뒤에 비운다 — 아이폰에서 "완료"를 눌러도 아무 반응이 없던 버그 수정(2026-12-25)
- 파일 선택은 `<label>`+직접 탭 가능한 `<input type="file">`(버튼 100% 덮음 · `pointer-events:auto`), `change`·`input` 둘 다 수신 + 피커 복귀(`visibilitychange`/`focus`) 1.2초 안전망 — iOS 홈 화면 앱(standalone)에서 사진 추가 시 아무 반응이 없던 문제 수정(2026-12-26, v6)

## 검증 (`work/vlog-cam-v3-verify/verify.py`)

Playwright Chromium으로 로컬 서버(`python3 -m http.server`)를 띄워 검증했습니다.

- 모바일 390×844(iPhone UA·터치·DPR 2) · 데스크톱 1280×800 · 구버전 데이터 마이그레이션 컨텍스트에서 **237개 항목 전부 통과**
- 콘솔 에러 0 · 페이지 에러 0 · 실패 요청 0 · 가로/세로 넘침 0 (빈 상태·샘플·시트 각각·데스크톱)
- 실제 흐름 검증: 샘플 5컷 불러오기, 크로스페이드 2레이어 경계, 영상 선택→구간 자르기(실제 프레임 필름스트립·핸들 드래그·1초 미니·또 추가), 90° 회전+화면 맞춤/꽉 채움 기하, 가로 사진 contain/cover, 노출 시간(칩·슬라이더·직접 입력·전체 사진 적용·미세 줌), 자막/스탬프/필터/오디오(BGM·원음 볼륨·미리듣기), 재생·일시정지·BGM 재생·스크럽, 파일 추가(가로 PNG + 12초 mp4)와 그 영상의 구간 자르기·복제·삭제·Undo/Redo, 순서 이동, 프로젝트 생성·전환, 새로고침 후 IndexedDB 복원, **720p 1초 실제 내보내기(WebM 생성·<video> 재생·프레임 밝기 확인·다운로드 링크)**, 데스크톱 2단 편집기·드로어, 구버전 v2 데이터 마이그레이션
- 검증 기록: `work/vlog-cam-v3-verify/verify-report.json`

### 2026-12-25 사진·영상 추가 버그 수정 검증 (`work/vlog-cam-fix-verify/verify.py`)

Playwright Chromium iPhone 390×844(iPhone UA·터치·DPR 2)에서 **60개 항목 전부 통과**, 콘솔·페이지 에러 0.
빈 상태 버튼·`추가` 시트 버튼 경로, JPEG/PNG/MP4 여러 개, 빈 MIME `.JPG`, 같은 파일 연속 두 번, 깨진 HEIC/JPG/MP4(멈추지 않고 안내 토스트), IndexedDB 저장 1회 실패 후 복사본 재시도·계속 실패 시 토스트, 새로고침 후 복원, 데스크톱 1280×800 포함. 파일 읽기 시점에 `input.value`가 비어 있지 않음을 훅으로 확인.
검증 스크린샷: `downloads/vlog-cam-photo-added.png`

## 변경 이력

### v6 — 2026-12-26 · iOS 홈 화면 앱 사진 추가 무반응 근본 수정

- **직접 탭 가능한 파일 input**: 숨겨 둔 1×1 `pointer-events:none` `#fileInput`을 없애고, 빈 화면 `내 영상·사진 추가`(`#btnEmptyAdd`)와 추가 시트(`add`)의 같은 버튼을 `<label class="btn-primary file-btn">…<input type="file" class="file-native" accept="image/*,video/*" multiple></label>`로 교체. input이 버튼 전체(100%)를 덮어 실제 사용자 탭이 input에 직접 전달된다(JS `.click()` 우회 제거, `tabindex="-1"`·`aria-hidden="true"`·`pointer-events:none` 제거). 버튼 디자인은 기존 `.btn-primary` 그대로.
- **change + input 이중 수신 + 중복 가드**: 이벤트가 오면 즉시 `가져오는 중…` 토스트(0개면 `선택된 사진·영상이 없어요`). 원본 File 복사가 끝난 뒤에만 해당 input의 `value`를 비우고, 원본 File을 그대로 쓰는 큰 영상(`keepInput`)은 비우지 않는다.
- **피커 복귀 안전망**: 파일 선택을 위해 피커가 열렸다가 앱으로 돌아왔는데(`visibilitychange` visible / `window focus`) 1.2초 안에 `change`/`input`이 오지 않고 `input.files`에 새 파일이 있으면 자동으로 `addFiles` 실행. 단순 취소(`files.length === 0`)는 조용히 종료.
- **`materializeMedia` FileReader 폴백**: `file.arrayBuffer()`가 실패하거나 타임아웃이면 `FileReader.readAsArrayBuffer(file)`로 1회 재시도(구형/일부 iOS WKWebView 방어).
- **버전 확인**: 프로젝트 보관함 시트 `.simnote` 끝에 작게 `· v6` 표시. `registerSW()`가 `load` 직후와 `visibilitychange`(visible)마다 `reg.update()`를 호출(강제 새로고침 없음). `sw.js` `VERSION` = `vlogcam-2026-12-26-v6`.
- **검증**: `work/vlog-cam-v6-verify/verify.py` — Playwright Chromium 390×844·360×800 및 라이브, 결과는 `work/vlog-cam-v6-verify/verify-report.json`.

## 스크린샷 (`downloads/vlog-cam-v3-live/`)

- `01-mobile-editor.png` — 모바일 편집기 첫 화면(샘플 5컷)
- `02-mobile-trim-rotate.png` — 영상 컷 구간 자르기 + 90° 회전 + 화면 맞춤
- `03-mobile-photo-time.png` — 사진 노출 시간 시트
- `04-mobile-export.png` — 내보내기 시트(실제 내보내기 옵션)
- `05-desktop-editor.png` — 데스크톱 2단 편집기
- `extra/` — 빈 상태, 회전 시트, 오디오 시트, 프로젝트 시트, 내보내기 완료, 데스크톱 내보내기 드로어, 구버전 데이터 마이그레이션

## 알려진 제한

- **실제 iPhone Safari 기기에서는 미확인** — Playwright Chromium의 iPhone UA·뷰포트 에뮬레이션으로만 검증했습니다. (이 환경의 Playwright WebKit은 시스템 라이브러리 누락으로 실행 불가)
- **내보내기 코덱은 브라우저에 따라 다름**: Chromium 계열은 WebM(VP9/VP8 + Opus)으로, Safari(iOS 14.3+)는 MP4(H.264/AAC) 경로를 우선 시도합니다. 4K·60fps는 기기에 따라 오래 걸리거나 실패할 수 있어 1080p·30fps를 권장
- 미리보기 배경 음악은 재생을 시작할 때 곡 처음부터 재생됩니다(타임라인 위치로 BGM을 시크하지 않음). 내보내기는 곡 처음부터 전체 길이만큼 믹싱
- 아이폰 HEIC 사진은 Safari에서는 표시·썸네일이 되지만, Chromium 등 HEIC 디코더가 없는 브라우저에서는 추가되지 않을 수 있음
- 긴 영상(수 분)의 구간 자르기는 전체 원본 길이 기준 필름스트립이라 정밀도가 낮을 수 있음
- 내보내기 중에는 해상도·프레임을 바꿀 수 없고, 시트를 닫아도 녹화는 계속 진행됩니다

## 배포 메모

`sheun149/vlog-cam` 저장소 `main` 브랜치 루트에 이 폴더 내용을 올리고 GitHub Pages(`https://sheun149.github.io/vlog-cam/`)로 제공합니다.
아이콘은 기존 1안 PNG를 그대로 사용하며, v3에서 Noto Sans KR 폰트는 Pretendard Variable로 교체했습니다.
