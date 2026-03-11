# 맛도리원정대 - 데이터베이스 설계

## ER 다이어그램

```
profiles (1) ──── (N) restaurants
    │                    │
    │                    ├── (N) restaurant_photos
    │                    │
    │                    └── (N) restaurant_reviews
    │                              │
    └──────────────────────────────┘
```

## 테이블 설계

### 1. profiles (사용자 프로필)

Supabase Auth의 `auth.users`와 연동되는 공개 프로필 테이블.

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|---------|------|
| id | uuid | PK, FK → auth.users.id | 사용자 고유 ID |
| email | text | NOT NULL | 이메일 |
| display_name | text | NOT NULL | 표시 이름 |
| avatar_url | text | NULLABLE | 프로필 이미지 URL |
| role | text | NOT NULL, DEFAULT 'pending' | 역할: pending/member/admin |
| bio | text | NULLABLE | 자기소개 |
| created_at | timestamptz | DEFAULT now() | 가입일 |
| updated_at | timestamptz | DEFAULT now() | 수정일 |

**CHECK**: role IN ('pending', 'member', 'admin')

### 2. restaurants (맛집)

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|---------|------|
| id | uuid | PK, DEFAULT gen_random_uuid() | 맛집 고유 ID |
| name | text | NOT NULL | 맛집 이름 |
| address | text | NOT NULL | 지번 주소 |
| road_address | text | NULLABLE | 도로명 주소 |
| latitude | double precision | NOT NULL | 위도 |
| longitude | double precision | NOT NULL | 경도 |
| category | text | NOT NULL | 카테고리 |
| one_line_description | text | NULLABLE | 한 줄 설명 |
| recommended_menu | text | NULLABLE | 추천 메뉴 |
| price_range | text | NULLABLE | 가격대 |
| visit_date | date | NULLABLE | 방문 일자 |
| created_by | uuid | FK → profiles.id, NOT NULL | 등록자 |
| created_at | timestamptz | DEFAULT now() | 등록일 |
| updated_at | timestamptz | DEFAULT now() | 수정일 |

**CHECK**: category IN ('한식', '중식', '일식', '양식', '카페', '분식', '치킨', '피자', '패스트푸드', '기타')

### 3. restaurant_photos (맛집 사진)

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|---------|------|
| id | uuid | PK, DEFAULT gen_random_uuid() | 사진 고유 ID |
| restaurant_id | uuid | FK → restaurants.id, NOT NULL | 맛집 ID |
| uploaded_by | uuid | FK → profiles.id, NOT NULL | 업로더 |
| image_url | text | NOT NULL | 이미지 URL |
| caption | text | NULLABLE | 사진 설명 |
| created_at | timestamptz | DEFAULT now() | 업로드일 |

### 4. restaurant_reviews (맛집 리뷰)

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|---------|------|
| id | uuid | PK, DEFAULT gen_random_uuid() | 리뷰 고유 ID |
| restaurant_id | uuid | FK → restaurants.id, NOT NULL | 맛집 ID |
| author_id | uuid | FK → profiles.id, NOT NULL | 작성자 |
| rating | integer | NOT NULL | 평점 (1~5) |
| content | text | NOT NULL | 리뷰 내용 |
| created_at | timestamptz | DEFAULT now() | 작성일 |
| updated_at | timestamptz | DEFAULT now() | 수정일 |

**CHECK**: rating >= 1 AND rating <= 5

## RLS (Row Level Security) 정책

### profiles
- **SELECT**: 모든 사용자 (public)
- **UPDATE**: 본인만 (auth.uid() = id)

### restaurants
- **SELECT**: 모든 사용자 (public)
- **INSERT**: member 이상 (role IN ('member', 'admin'))
- **UPDATE**: 등록자 본인 OR admin
- **DELETE**: admin만

### restaurant_photos
- **SELECT**: 모든 사용자 (public)
- **INSERT**: member 이상
- **DELETE**: 업로더 본인 OR admin

### restaurant_reviews
- **SELECT**: 모든 사용자 (public)
- **INSERT**: member 이상
- **UPDATE**: 작성자 본인 OR admin
- **DELETE**: 작성자 본인 OR admin

## 인덱스

- `restaurants.created_by` (FK index)
- `restaurants.category` (필터링)
- `restaurant_photos.restaurant_id` (FK index)
- `restaurant_reviews.restaurant_id` (FK index)
- `restaurant_reviews.author_id` (FK index)
