import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { RestaurantCard } from '@/components/restaurant/restaurant-card';
import { MemberCard } from '@/components/restaurant/member-card';
import type { RestaurantWithProfile } from '@/lib/types/database';

export default async function HomePage() {
  const supabase = await createClient();

  const { data: restaurants } = await supabase
    .from('restaurants')
    .select('*, profiles(id, display_name, avatar_url)')
    .order('created_at', { ascending: false })
    .limit(6);

  const { data: members } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['member', 'admin'])
    .order('created_at', { ascending: true })
    .limit(8);

  return (
    <div>
      {/* 히어로 섹션 */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gold-100 via-cream-200 to-cream-50">
        {/* 방사형 배경 패턴 */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px]">
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                className="absolute top-1/2 left-1/2 h-[400px] w-0.5 bg-gold-500 origin-bottom"
                style={{ transform: `rotate(${i * 15}deg)` }}
              />
            ))}
          </div>
        </div>

        <div className="container mx-auto px-4 py-16 md:py-24 text-center relative">
          <div className="text-6xl md:text-8xl mb-6">🍽️</div>
          <h1 className="text-3xl md:text-5xl font-black text-brown-800 mb-3">
            맛도리원정대
          </h1>
          <p className="text-xl md:text-2xl font-bold text-warm-500 mb-4">
            공동 맛집 지도
          </p>
          <p className="text-brown-600 mb-8 text-lg">
            맛있는 곳은 우리가 찾아간다!
          </p>
          <Link href="/map">
            <Button size="lg" className="bg-warm-400 hover:bg-warm-500 text-white text-lg px-8 py-6 rounded-full shadow-lg">
              🗺️ 지도 보러가기
            </Button>
          </Link>
        </div>
      </section>

      {/* 최근 등록된 맛집 */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-brown-800">최근 등록된 맛집</h2>
          <Link href="/map">
            <Button variant="ghost" className="text-warm-500 hover:text-warm-600">
              전체보기 →
            </Button>
          </Link>
        </div>

        {restaurants && restaurants.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(restaurants as unknown as RestaurantWithProfile[]).map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📷</div>
            <p className="text-brown-500 text-lg">아직 등록된 맛집이 없어요</p>
            <p className="text-brown-400 text-sm mt-1">첫 번째 맛집을 등록해보세요!</p>
          </div>
        )}
      </section>

      {/* 멤버 섹션 */}
      <section className="bg-cream-100 py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-brown-800 text-center mb-8">원정대 멤버</h2>

          {members && members.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-4">
              {members.map((member) => (
                <MemberCard key={member.id} member={member} />
              ))}
            </div>
          ) : (
            <p className="text-center text-brown-500">아직 멤버가 없어요</p>
          )}
        </div>
      </section>
    </div>
  );
}
