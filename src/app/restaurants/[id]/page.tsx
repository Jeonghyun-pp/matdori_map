import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { KakaoMap } from '@/components/map/kakao-map';
import { PhotoGallery } from '@/components/restaurant/photo-gallery';
import { ReviewSection } from '@/components/restaurant/review-section';
import { MemberCard } from '@/components/restaurant/member-card';
import type { RestaurantWithProfile, RestaurantPhotoWithProfile, RestaurantReviewWithProfile } from '@/lib/types/database';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RestaurantDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const restaurantRes = await supabase
    .from('restaurants')
    .select('*, profiles(id, display_name, avatar_url)')
    .eq('id', id)
    .single();

  if (!restaurantRes.data) notFound();
  const restaurant = restaurantRes.data as unknown as RestaurantWithProfile;

  const photosRes = await supabase
    .from('restaurant_photos')
    .select('*, profiles(id, display_name, avatar_url)')
    .eq('restaurant_id', id)
    .order('created_at', { ascending: false });

  const reviewsRes = await supabase
    .from('restaurant_reviews')
    .select('*, profiles(id, display_name, avatar_url)')
    .eq('restaurant_id', id)
    .order('created_at', { ascending: false });

  const photos = (photosRes.data || []) as unknown as RestaurantPhotoWithProfile[];
  const reviews = (reviewsRes.data || []) as unknown as RestaurantReviewWithProfile[];

  // 기여자 목록 (중복 제거)
  const contributorIds = new Set<string>();
  contributorIds.add(restaurant.created_by);
  photos.forEach((p) => contributorIds.add(p.uploaded_by));
  reviews.forEach((r) => contributorIds.add(r.author_id));

  const { data: contributors } = await supabase
    .from('profiles')
    .select('*')
    .in('id', Array.from(contributorIds));

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* 헤더 */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Badge className="bg-olive-500 text-white mb-2">{restaurant.category}</Badge>
            <h1 className="text-3xl font-bold text-brown-800">{restaurant.name}</h1>
            <p className="text-brown-500 mt-1">{restaurant.road_address || restaurant.address}</p>
            {restaurant.one_line_description && (
              <p className="text-brown-600 mt-2 text-lg">{restaurant.one_line_description}</p>
            )}
          </div>
          {avgRating && (
            <div className="text-center shrink-0">
              <div className="text-3xl font-bold text-gold-500">★ {avgRating}</div>
              <p className="text-xs text-brown-400">{reviews.length}개 리뷰</p>
            </div>
          )}
        </div>
      </div>

      {/* 미니 지도 */}
      <Card className="mb-6 border-brown-200 overflow-hidden">
        <div className="h-48">
          <KakaoMap
            center={{ lat: restaurant.latitude, lng: restaurant.longitude }}
            level={3}
            markers={[{
              id: restaurant.id,
              latitude: restaurant.latitude,
              longitude: restaurant.longitude,
              name: restaurant.name,
            }]}
            className="w-full h-full"
          />
        </div>
      </Card>

      {/* 사진 갤러리 */}
      <section className="mb-8">
        <h2 className="text-xl font-bold text-brown-800 mb-4">사진</h2>
        <PhotoGallery photos={photos} />
      </section>

      {/* 정보 */}
      <Card className="mb-8 border-brown-200">
        <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {restaurant.recommended_menu && (
            <div>
              <p className="text-xs text-brown-400 mb-1">추천 메뉴</p>
              <p className="font-medium text-brown-800">🍴 {restaurant.recommended_menu}</p>
            </div>
          )}
          {restaurant.price_range && (
            <div>
              <p className="text-xs text-brown-400 mb-1">가격대</p>
              <p className="font-medium text-brown-800">💰 {restaurant.price_range}</p>
            </div>
          )}
          {restaurant.visit_date && (
            <div>
              <p className="text-xs text-brown-400 mb-1">방문일</p>
              <p className="font-medium text-brown-800">
                📅 {new Date(restaurant.visit_date).toLocaleDateString('ko-KR')}
              </p>
            </div>
          )}
          <div>
            <p className="text-xs text-brown-400 mb-1">등록자</p>
            <Link href={`/members/${restaurant.profiles?.id}`} className="font-medium text-warm-500 hover:underline">
              👤 {restaurant.profiles?.display_name}
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* 리뷰 */}
      <section className="mb-8">
        <ReviewSection restaurantId={restaurant.id} initialReviews={reviews} />
      </section>

      {/* 기여자 */}
      {contributors && contributors.length > 0 && (
        <section>
          <h3 className="text-lg font-bold text-brown-800 mb-4">기여한 멤버</h3>
          <div className="flex flex-wrap gap-2">
            {contributors.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
