'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { KakaoMap } from '@/components/map/kakao-map';
import { RestaurantCard } from '@/components/restaurant/restaurant-card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { RestaurantWithProfile, RestaurantCategory, Profile } from '@/lib/types/database';

const CATEGORIES: RestaurantCategory[] = [
  '한식', '중식', '일식', '양식', '카페', '분식', '치킨', '피자', '패스트푸드', '기타',
];

export default function MapPage() {
  const [restaurants, setRestaurants] = useState<RestaurantWithProfile[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedMember, setSelectedMember] = useState<string>('전체');
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const [restaurantsRes, membersRes] = await Promise.all([
        supabase
          .from('restaurants')
          .select('*, profiles(id, display_name, avatar_url)')
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('*')
          .in('role', ['member', 'admin']),
      ]);

      if (restaurantsRes.data) {
        setRestaurants(restaurantsRes.data as unknown as RestaurantWithProfile[]);
      }
      if (membersRes.data) {
        setMembers(membersRes.data);
      }
      setLoading(false);
    };

    fetchData();
  }, [supabase]);

  const filtered = restaurants.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.recommended_menu?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === '전체' || r.category === selectedCategory;

    const matchesMember =
      selectedMember === '전체' || r.created_by === selectedMember;

    return matchesSearch && matchesCategory && matchesMember;
  });

  const mapMarkers = filtered.map((r) => ({
    id: r.id,
    latitude: r.latitude,
    longitude: r.longitude,
    name: r.name,
    category: r.category,
    recommended_menu: r.recommended_menu,
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="text-4xl mb-3 animate-bounce">🍽️</div>
          <p className="text-brown-500">맛집을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)]">
      {/* 데스크톱: split layout */}
      <div className="hidden md:flex h-full">
        {/* 좌측 패널 */}
        <div className="w-[420px] border-r border-brown-200 flex flex-col bg-cream-50">
          <div className="p-4 space-y-3 border-b border-brown-200">
            <Input
              placeholder="맛집 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-brown-200"
            />

            {/* 카테고리 필터 */}
            <div className="flex flex-wrap gap-1.5">
              <Badge
                variant={selectedCategory === '전체' ? 'default' : 'outline'}
                className={`cursor-pointer ${selectedCategory === '전체' ? 'bg-warm-400 text-white' : 'border-brown-300 text-brown-600 hover:bg-cream-200'}`}
                onClick={() => setSelectedCategory('전체')}
              >
                전체
              </Badge>
              {CATEGORIES.map((cat) => (
                <Badge
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  className={`cursor-pointer ${selectedCategory === cat ? 'bg-olive-500 text-white' : 'border-brown-300 text-brown-600 hover:bg-cream-200'}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Badge>
              ))}
            </div>

            {/* 멤버 필터 */}
            {members.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <Badge
                  variant={selectedMember === '전체' ? 'default' : 'outline'}
                  className={`cursor-pointer ${selectedMember === '전체' ? 'bg-gold-500 text-white' : 'border-brown-300 text-brown-600 hover:bg-cream-200'}`}
                  onClick={() => setSelectedMember('전체')}
                >
                  전체 멤버
                </Badge>
                {members.map((m) => (
                  <Badge
                    key={m.id}
                    variant={selectedMember === m.id ? 'default' : 'outline'}
                    className={`cursor-pointer ${selectedMember === m.id ? 'bg-gold-500 text-white' : 'border-brown-300 text-brown-600 hover:bg-cream-200'}`}
                    onClick={() => setSelectedMember(m.id)}
                  >
                    {m.display_name}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* 맛집 리스트 */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
            <p className="text-sm text-brown-500">{filtered.length}개의 맛집</p>
            {filtered.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} compact />
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <div className="text-4xl mb-2">🔍</div>
                <p className="text-brown-500">검색 결과가 없어요</p>
              </div>
            )}
          </div>
        </div>

        {/* 우측 지도 */}
        <div className="flex-1">
          <KakaoMap markers={mapMarkers} className="w-full h-full" />
        </div>
      </div>

      {/* 모바일 */}
      <div className="md:hidden h-full flex flex-col">
        <div className="p-3 space-y-2 border-b border-brown-200 bg-cream-50">
          <Input
            placeholder="맛집 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-brown-200"
          />
          <div className="flex flex-wrap gap-1">
            <Badge
              variant={selectedCategory === '전체' ? 'default' : 'outline'}
              className={`cursor-pointer text-xs ${selectedCategory === '전체' ? 'bg-warm-400 text-white' : 'border-brown-300 text-brown-600'}`}
              onClick={() => setSelectedCategory('전체')}
            >
              전체
            </Badge>
            {CATEGORIES.map((cat) => (
              <Badge
                key={cat}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                className={`cursor-pointer text-xs ${selectedCategory === cat ? 'bg-olive-500 text-white' : 'border-brown-300 text-brown-600'}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </Badge>
            ))}
          </div>
        </div>

        {showMap ? (
          <div className="flex-1 relative">
            <KakaoMap markers={mapMarkers} className="w-full h-full" />
            <Button
              onClick={() => setShowMap(false)}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-brown-800 text-white shadow-lg"
            >
              📋 리스트 보기
            </Button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <p className="text-sm text-brown-500">{filtered.length}개의 맛집</p>
            {filtered.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} compact />
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <div className="text-4xl mb-2">🔍</div>
                <p className="text-brown-500">검색 결과가 없어요</p>
              </div>
            )}
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2">
              <Button
                onClick={() => setShowMap(true)}
                className="bg-warm-400 hover:bg-warm-500 text-white shadow-lg rounded-full px-6"
              >
                🗺️ 지도 보기
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
