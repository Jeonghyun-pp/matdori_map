# 맛도리원정대 - 폴더 구조

```
matdori_map/
├── docs/                          # 프로젝트 문서
│   ├── 01-architecture.md
│   ├── 02-database-design.md
│   ├── 03-folder-structure.md
│   └── 04-implementation-plan.md
│
├── supabase/
│   ├── schema.sql                 # 테이블 생성 SQL
│   └── seed.sql                   # 시드 데이터
│
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx             # 루트 레이아웃
│   │   ├── page.tsx               # 홈 페이지 (/)
│   │   ├── globals.css            # 글로벌 스타일
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx           # 로그인 (/login)
│   │   │
│   │   ├── signup/
│   │   │   └── page.tsx           # 회원가입 (/signup)
│   │   │
│   │   ├── map/
│   │   │   └── page.tsx           # 지도 탐색 (/map)
│   │   │
│   │   ├── restaurants/
│   │   │   ├── new/
│   │   │   │   └── page.tsx       # 맛집 등록 (/restaurants/new)
│   │   │   └── [id]/
│   │   │       ├── page.tsx       # 맛집 상세 (/restaurants/[id])
│   │   │       └── edit/
│   │   │           └── page.tsx   # 맛집 수정 (/restaurants/[id]/edit)
│   │   │
│   │   ├── members/
│   │   │   └── [id]/
│   │   │       └── page.tsx       # 멤버 프로필 (/members/[id])
│   │   │
│   │   ├── admin/
│   │   │   ├── page.tsx           # 관리자 대시보드 (/admin)
│   │   │   └── users/
│   │   │       └── page.tsx       # 사용자 관리 (/admin/users)
│   │   │
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── route.ts       # Supabase Auth 콜백
│   │   │
│   │   └── api/
│   │       └── restaurants/
│   │           └── route.ts       # REST API (필요 시)
│   │
│   ├── components/
│   │   ├── ui/                    # shadcn/ui 컴포넌트
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── select.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   └── tabs.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── header.tsx         # 공통 헤더/네비게이션
│   │   │   └── footer.tsx         # 공통 푸터
│   │   │
│   │   ├── map/
│   │   │   ├── kakao-map.tsx      # 카카오맵 래퍼
│   │   │   ├── map-marker.tsx     # 마커 컴포넌트
│   │   │   └── place-search.tsx   # 장소 검색
│   │   │
│   │   ├── restaurant/
│   │   │   ├── restaurant-card.tsx    # 맛집 카드
│   │   │   ├── restaurant-form.tsx    # 맛집 등록/수정 폼
│   │   │   ├── photo-upload.tsx       # 사진 업로드
│   │   │   ├── photo-gallery.tsx      # 사진 갤러리
│   │   │   └── review-section.tsx     # 리뷰 섹션
│   │   │
│   │   └── auth/
│   │       └── auth-provider.tsx  # 인증 컨텍스트
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts          # 브라우저용 Supabase 클라이언트
│   │   │   ├── server.ts          # 서버용 Supabase 클라이언트
│   │   │   └── middleware.ts      # 미들웨어용 클라이언트
│   │   │
│   │   ├── types/
│   │   │   └── database.ts        # DB 타입 정의
│   │   │
│   │   └── utils.ts               # 유틸리티 함수
│   │
│   └── middleware.ts              # Next.js 미들웨어 (인증 체크)
│
├── public/
│   └── images/                    # 정적 이미지
│
├── .env.local.example             # 환경변수 예시
├── next.config.ts                 # Next.js 설정
├── tailwind.config.ts             # Tailwind 설정
├── tsconfig.json                  # TypeScript 설정
├── package.json
└── README.md
```
