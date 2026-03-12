# 맛도리원정대 공동 맛집 지도

맛집탐방동아리 맛도리원정대의 공동 맛집 아카이브 웹 서비스입니다.

## 기술 스택

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: Supabase (PostgreSQL + Auth + Storage)
- **Map**: Kakao Maps JavaScript SDK
- **Deploy**: Vercel

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

`.env.local.example`을 `.env.local`로 복사하고 실제 값을 입력하세요.

```bash
cp .env.local.example .env.local
```

필요한 키:
- **Supabase**: [supabase.com](https://supabase.com) 프로젝트 생성 후 URL과 anon key
- **Kakao Maps**: [developers.kakao.com](https://developers.kakao.com) 앱 생성 후 JavaScript 키

### 3. Supabase 데이터베이스 설정

Supabase SQL Editor에서 실행:

```bash
# 1. 스키마 생성
supabase/schema.sql

# 2. (선택) 시드 데이터
supabase/seed.sql
```

### 4. 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000)에서 확인하세요.

## 주요 기능

- 공개 맛집 지도 탐색 (로그인 불필요)
- 회원가입 → 관리자 승인 → 멤버 활동
- 맛집 등록 (카카오 장소 검색 연동)
- 사진 업로드 (최대 3장, 업로더 정보 표시)
- 리뷰 작성 (별점 + 한줄평)
- 멤버 프로필 (기여 내역)
- 관리자 대시보드 (사용자 승인, 콘텐츠 관리)

## 페이지 구조

| 경로 | 설명 | 접근 권한 |
|------|------|----------|
| `/` | 홈 | 공개 |
| `/map` | 지도 탐색 | 공개 |
| `/restaurants/[id]` | 맛집 상세 | 공개 |
| `/members` | 멤버 목록 | 공개 |
| `/members/[id]` | 멤버 프로필 | 공개 |
| `/login` | 로그인 | 공개 |
| `/signup` | 회원가입 | 공개 |
| `/restaurants/new` | 맛집 등록 | member+ |
| `/restaurants/[id]/edit` | 맛집 수정 | 작성자/admin |
| `/admin` | 관리자 대시보드 | admin |
| `/admin/users` | 사용자 관리 | admin |

## 권한 구조

| 역할 | 설명 |
|------|------|
| public | 로그인 없이 열람 가능 |
| pending | 회원가입 후 승인 대기 |
| member | 승인된 멤버 (맛집 등록, 리뷰, 사진) |
| admin | 전체 관리 |

## Kakao Maps 설정

1. [Kakao Developers](https://developers.kakao.com)에서 앱 생성
2. **플랫폼** → Web에 도메인 등록 (`http://localhost:3000`)
3. **앱 키** → JavaScript 키를 `.env.local`에 입력
4. **제품 설정** → 카카오맵 활성화

## 배포

Vercel에 배포하려면:

1. GitHub에 푸시
2. Vercel에서 프로젝트 import
3. 환경변수 설정
4. 배포
