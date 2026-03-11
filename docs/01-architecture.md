# 맛도리원정대 공동 맛집 지도 - 전체 아키텍처

## 1. 시스템 아키텍처

```
┌─────────────────────────────────────────────────┐
│                    Client                        │
│  Next.js App Router (React Server Components)    │
│  + Tailwind CSS + shadcn/ui                      │
│  + Kakao Maps JavaScript SDK                     │
└──────────────┬──────────────────────┬────────────┘
               │ Server Actions       │ Client SDK
               │ Route Handlers       │
┌──────────────▼──────────────────────▼────────────┐
│                  Supabase                         │
│  ┌────────────┐ ┌──────────┐ ┌────────────────┐  │
│  │ Auth       │ │ Postgres │ │ Storage        │  │
│  │ (OAuth +   │ │ (DB +    │ │ (사진 업로드)  │  │
│  │  Email)    │ │  RLS)    │ │                │  │
│  └────────────┘ └──────────┘ └────────────────┘  │
└──────────────────────────────────────────────────┘
```

## 2. 기술 스택 상세

| 영역 | 기술 | 용도 |
|------|------|------|
| 프레임워크 | Next.js 14 (App Router) | SSR/SSG, API Routes |
| 언어 | TypeScript | 타입 안전성 |
| 스타일 | Tailwind CSS | 유틸리티 CSS |
| UI 컴포넌트 | shadcn/ui | 재사용 가능 컴포넌트 |
| 인증 | Supabase Auth | 이메일 회원가입/로그인 |
| DB | Supabase Postgres | 데이터 저장 + RLS |
| 파일 저장 | Supabase Storage | 맛집 사진 저장 |
| 지도 | Kakao Maps JS SDK | 지도 렌더링, 마커, 검색 |
| 배포 | Vercel | 호스팅 |

## 3. 핵심 데이터 흐름

### 맛집 등록 흐름
```
멤버 → 장소 검색 (Kakao API) → 결과 선택 → 좌표 저장
→ 상세 정보 입력 → 사진 업로드 (Supabase Storage)
→ DB 저장 (Supabase Postgres) → 지도에 마커 표시
```

### 권한 흐름
```
회원가입 → pending 상태 → 관리자 승인 → member 상태
→ 콘텐츠 생성 가능
```

### 탐색 흐름
```
공개 사용자 → 지도/리스트 탐색 → 카테고리/멤버 필터
→ 맛집 상세 → 사진/리뷰 열람
```

## 4. 인증 및 권한 구조

| 역할 | 읽기 | 쓰기 | 수정 | 삭제 | 사용자 관리 |
|------|------|------|------|------|------------|
| public | ✅ | ❌ | ❌ | ❌ | ❌ |
| pending | ✅ | ❌ | ❌ | ❌ | ❌ |
| member | ✅ | ✅ | ✅ (본인) | ❌ | ❌ |
| admin | ✅ | ✅ | ✅ (전체) | ✅ | ✅ |

## 5. 외부 서비스 연동

### Kakao Maps
- 지도 렌더링: Kakao Maps JavaScript SDK
- 장소 검색: Kakao Local API (키워드 검색)
- 좌표 ↔ 주소 변환: Kakao Geocoding API

### Supabase
- Auth: 이메일/비밀번호 인증
- Database: PostgreSQL + Row Level Security
- Storage: 이미지 파일 저장 (restaurant-photos 버킷)
