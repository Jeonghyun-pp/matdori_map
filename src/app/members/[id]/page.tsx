import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RestaurantCard } from '@/components/restaurant/restaurant-card';
import { ReviewCard } from '@/components/restaurant/review-card';
import type { RestaurantWithProfile, RestaurantPhotoWithProfile, RestaurantReviewWithProfile } from '@/lib/types/database';
import Image from 'next/image';
import Link from 'next/link';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MemberProfilePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const profileRes = await supabase.from('profiles').select('*').eq('id', id).single();
  if (!profileRes.data) notFound();
  const profile = profileRes.data;

  const restaurantsRes = await supabase
    .from('restaurants')
    .select('*, profiles(id, display_name, avatar_url)')
    .eq('created_by', id)
    .order('created_at', { ascending: false });

  const photosRes = await supabase
    .from('restaurant_photos')
    .select('*, profiles(id, display_name, avatar_url)')
    .eq('uploaded_by', id)
    .order('created_at', { ascending: false });

  const reviewsRes = await supabase
    .from('restaurant_reviews')
    .select('*, profiles(id, display_name, avatar_url)')
    .eq('author_id', id)
    .order('created_at', { ascending: false });

  const restaurants = (restaurantsRes.data || []) as unknown as RestaurantWithProfile[];
  const photos = (photosRes.data || []) as unknown as (RestaurantPhotoWithProfile & { restaurant_id: string })[];
  const reviews = (reviewsRes.data || []) as unknown as (RestaurantReviewWithProfile & { restaurant_id: string })[];

  const roleLabel = { pending: '승인 대기', member: '멤버', admin: '관리자' };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* 프로필 헤더 */}
      <div className="flex flex-col items-center mb-8">
        <Avatar className="h-24 w-24 mb-4">
          <AvatarImage src={profile.avatar_url || undefined} />
          <AvatarFallback className="bg-gold-400 text-brown-800 text-3xl font-bold">
            {profile.display_name[0]}
          </AvatarFallback>
        </Avatar>
        <h1 className="text-2xl font-bold text-brown-800">{profile.display_name}</h1>
        <Badge className={`mt-2 ${profile.role === 'admin' ? 'bg-warm-400' : 'bg-olive-500'} text-white`}>
          {roleLabel[profile.role as keyof typeof roleLabel]}
        </Badge>
        {profile.bio && (
          <p className="text-brown-500 mt-2 text-center max-w-md">{profile.bio}</p>
        )}
        <div className="flex gap-6 mt-4 text-sm text-brown-500">
          <span>맛집 {restaurants.length}개</span>
          <span>사진 {photos.length}장</span>
          <span>리뷰 {reviews.length}개</span>
        </div>
      </div>

      {/* 탭 */}
      <Tabs defaultValue="restaurants" className="w-full">
        <TabsList className="w-full bg-cream-100 border border-brown-200">
          <TabsTrigger value="restaurants" className="flex-1">등록한 맛집</TabsTrigger>
          <TabsTrigger value="photos" className="flex-1">사진</TabsTrigger>
          <TabsTrigger value="reviews" className="flex-1">리뷰</TabsTrigger>
        </TabsList>

        <TabsContent value="restaurants" className="mt-6">
          {restaurants.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {restaurants.map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </div>
          ) : (
            <p className="text-center text-brown-400 py-12">등록한 맛집이 없어요</p>
          )}
        </TabsContent>

        <TabsContent value="photos" className="mt-6">
          {photos.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {photos.map((photo) => (
                <Link key={photo.id} href={`/restaurants/${photo.restaurant_id}`}>
                  <div className="relative aspect-square rounded-lg overflow-hidden border border-brown-200 group">
                    <Image
                      src={photo.image_url}
                      alt={photo.caption || '사진'}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                      <p className="text-white/70 text-[10px]">
                        {new Date(photo.created_at).toLocaleDateString('ko-KR')}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-brown-400 py-12">업로드한 사진이 없어요</p>
          )}
        </TabsContent>

        <TabsContent value="reviews" className="mt-6">
          {reviews.length > 0 ? (
            <div className="space-y-3">
              {reviews.map((review) => (
                <div key={review.id}>
                  <Link href={`/restaurants/${review.restaurant_id}`} className="text-xs text-warm-500 hover:underline mb-1 block">
                    맛집 보기
                  </Link>
                  <ReviewCard review={review} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-brown-400 py-12">작성한 리뷰가 없어요</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
