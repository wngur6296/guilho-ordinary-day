# 구일호의 아주 평범한 하루

내레이터의 말을 들을까, 말까. 13개의 엔딩이 있는 텍스트 모험 게임.
iPhone Safari에서 **홈 화면에 추가**하면 설치 없이 앱처럼 실행됩니다. (오프라인 가능)

- 이미지: 전부 Canvas로 코드에서 그림 (이미지 파일 없음, 아이콘 PNG 3개만 존재)
- 사운드: WebAudio로 즉석 합성 (오디오 파일 없음)
- 내레이터 음성: 기기 내장 TTS (무료)
- 총 용량: 약 50KB

## GitHub Pages로 무료 배포
1. GitHub에서 새 저장소 만들기 (Public)
2. 이 폴더 안의 **파일 전체**를 저장소 루트에 업로드 (Add file → Upload files)
3. Settings → Pages → Branch: `main` / `(root)` → Save
4. 1~2분 뒤 `https://내아이디.github.io/저장소이름/` 접속
5. iPhone Safari로 열고 공유 버튼 → **홈 화면에 추가**

## 업데이트할 때
`sw.js` 맨 위의 `const V = 'gil-v1'` 숫자를 올려야 기존 사용자 캐시가 갱신됩니다.
