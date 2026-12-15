# Battery Software Group Homepage

https://batterysoftwaregroup.github.io · [Astro](https://astro.build) + [Tailwind CSS](https://tailwindcss.com), GitHub Pages

## 내용 수정
GitHub 웹에서 파일을 열고 연필(✏️) 아이콘 → 수정 → **Commit changes**. 2~3분 뒤 사이트에 반영됩니다.
형식이 틀리면 배포가 실패하고(Actions 탭에 빨간 ✕, 어느 파일이 문제인지 표시) 사이트는 직전 상태로 남습니다.

| 파일 | 내용 |
|---|---|
| `src/data/members/<id>.yaml` | 구성원 1명당 1파일, 사진은 `public/members/<id>.jpg`. 졸업하면 `end: YYYY-MM-DD`만 추가 → Alumni로 이동 |
| `src/data/publications/<id>.yaml` | 논문 1편당 1파일. `doi`와 `themes`만 쓰면 제목·저자·학술지·연도·권호는 자동 |
| `src/data/gallery/<id>.yaml` | 사진 1장당 1파일, 사진은 `public/gallery/` |
| `src/data/professor.yaml` | 교수 학력·경력·수상 |
| `src/content/news/YYYY-MM-DD-제목.md` | 소식 (`category`: paper / award / event) |
| `src/content/research/*.md` | 연구 주제 |
| `src/site.ts` | 연구실 이름, 소개 문구, 주소 |

논문 예시 (`src/data/publications/kim2026eesb.yaml`):
```yaml
doi: 10.1039/d6eb00093b
themes:
- microstructures   # cells-packs-bms / microstructures / techno-economic
highlight: true     # 선택: 대표 논문
```
자세한 작성 규칙은 연구실 공유 드라이브의 편집 가이드를 참고하세요.

## 로컬 실행
```
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 생성
```
