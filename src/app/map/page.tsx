'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-provider';
import { KakaoMap } from '@/components/map/kakao-map';
import { RestaurantCard } from '@/components/restaurant/restaurant-card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { RestaurantWithProfile, RestaurantCategory, Profile } from '@/lib/types/database';

const CATEGORIES: RestaurantCategory[] = [
  '한식', '중식', '일식', '양식', '카페', '분식', '치킨', '피자', '패스트푸드', '기타',
];

const PRICE_RANGES = ['~5천원', '5천~1만원', '1~2만원', '2~3만원', '3만원~'];

export default function MapPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<RestaurantWithProfile[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedMember, setSelectedMember] = useState<string>('전체');
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);

  // 클릭 등록 모드
  const [addMode, setAddMode] = useState(false);
  const [clickedPos, setClickedPos] = useState<{ lat: number; lng: number } | null>(null);
  const [quickForm, setQuickForm] = useState({
    name: '',
    category: '한식' as RestaurantCategory,
    recommendedMenu: '',
    priceRange: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const supabase = createClient();

  const isMemberOrAdmin = profile && (profile.role === 'member' || profile.role === 'admin');

  const handleMapClick = (lat: number, lng: number) => {
    if (!addMode) return;
    setClickedPos({ lat, lng });
    setQuickForm({ name: '', category: '한식', recommendedMenu: '', priceRange: '', description: '' });
    setSubmitError('');
  };

  const handleQuickSubmit = async () => {
    if (!profile || !clickedPos || !quickForm.name.trim()) return;
    setSubmitting(true);
    setSubmitError('');

    // 역지오코딩으로 주소 가져오기
    let address = `${clickedPos.lat.toFixed(6)}, ${clickedPos.lng.toFixed(6)}`;
    let roadAddress = '';
    try {
      if (window.kakao?.maps) {
        await new Promise<void>((resolve) => {
          window.kakao.maps.load(() => {
            const geocoder = new window.kakao.maps.services.Geocoder();
            geocoder.addressSearch(`${clickedPos.lat},${clickedPos.lng}`, () => {
              resolve();
            });
          });
        });
        // coord2Address로 주소 변환
        await new Promise<void>((resolve) => {
          window.kakao.maps.load(() => {
            const geocoder = new window.kakao.maps.services.Geocoder();
            geocoder.coord2Address(
              clickedPos.lng,
              clickedPos.lat,
              (result, status) => {
                if (status === window.kakao.maps.services.Status.OK && result[0]) {
                  address = result[0].address.address_name;
                  if (result[0].road_address) {
                    roadAddress = result[0].road_address.address_name;
                  }
                }
                resolve();
              }
            );
          });
        });
      }
    } catch {
      // 주소 변환 실패해도 좌표로 저장
    }

    const { error } = await supabase.from('restaurants').insert({
      name: quickForm.name,
      address,
      road_address: roadAddress || null,
      latitude: clickedPos.lat,
      longitude: clickedPos.lng,
      category: quickForm.category,
      one_line_description: quickForm.description || null,
      recommended_menu: quickForm.recommendedMenu || null,
      price_range: quickForm.priceRange || null,
      created_by: profile.id,
    });

    if (error) {
      setSubmitError('등록 실패: ' + error.message);
      setSubmitting(false);
      return;
    }

    // 새로고침해서 목록 업데이트
    setClickedPos(null);
    setAddMode(false);
    setSubmitting(false);
    router.refresh();
    // 데이터 다시 불러오기
    const { data } = await supabase
      .from('restaurants')
      .select('*, profiles(id, display_name, avatar_url)')
      .order('created_at', { ascending: false });
    if (data) setRestaurants(data as unknown as RestaurantWithProfile[]);
  };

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
        <div className="flex-1 relative">
          <KakaoMap
            markers={[
              ...mapMarkers,
              ...(clickedPos ? [{ id: 'new-pin', latitude: clickedPos.lat, longitude: clickedPos.lng, name: quickForm.name || '새 맛집' }] : []),
            ]}
            onMapClick={addMode ? handleMapClick : undefined}
            className={`w-full h-full ${addMode ? 'cursor-crosshair' : ''}`}
          />

          {/* 등록 버튼들 */}
          {isMemberOrAdmin && (
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              <Button
                onClick={() => router.push('/restaurants/new')}
                className="bg-warm-400 hover:bg-warm-500 text-white shadow-lg"
              >
                + 맛집 등록
              </Button>
              <Button
                onClick={() => { setAddMode(!addMode); setClickedPos(null); }}
                variant={addMode ? 'default' : 'outline'}
                className={addMode ? 'bg-olive-500 hover:bg-olive-600 text-white shadow-lg' : 'bg-white border-brown-300 text-brown-700 shadow-lg hover:bg-cream-100'}
              >
                {addMode ? '취소' : '지도에서 찍기'}
              </Button>
            </div>
          )}

          {/* 클릭 등록 안내 */}
          {addMode && !clickedPos && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-brown-800 text-white px-4 py-2 rounded-full shadow-lg text-sm">
              지도를 클릭하여 맛집 위치를 지정하세요
            </div>
          )}

          {/* 빠른 등록 폼 */}
          {clickedPos && (
            <div className="absolute bottom-4 left-4 right-4 max-w-sm">
              <Card className="border-brown-200 shadow-xl">
                <CardHeader className="pb-2">
                  <CardTitle className="text-brown-800 text-base">맛집 빠른 등록</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <Label className="text-brown-700 text-sm">이름 *</Label>
                    <Input
                      placeholder="맛집 이름"
                      value={quickForm.name}
                      onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                      className="border-brown-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-brown-700 text-sm">카테고리</Label>
                    <Select value={quickForm.category} onValueChange={(v) => setQuickForm({ ...quickForm, category: v as RestaurantCategory })}>
                      <SelectTrigger className="border-brown-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-brown-700 text-sm">추천 메뉴</Label>
                    <Input
                      placeholder="대표 메뉴"
                      value={quickForm.recommendedMenu}
                      onChange={(e) => setQuickForm({ ...quickForm, recommendedMenu: e.target.value })}
                      className="border-brown-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-brown-700 text-sm">가격대</Label>
                    <Select value={quickForm.priceRange} onValueChange={(v) => setQuickForm({ ...quickForm, priceRange: v || '' })}>
                      <SelectTrigger className="border-brown-200">
                        <SelectValue placeholder="선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {PRICE_RANGES.map((p) => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-brown-700 text-sm">한 줄 설명</Label>
                    <Textarea
                      placeholder="짧은 설명"
                      value={quickForm.description}
                      onChange={(e) => setQuickForm({ ...quickForm, description: e.target.value })}
                      className="border-brown-200 min-h-[40px]"
                    />
                  </div>
                  {submitError && (
                    <p className="text-xs text-red-500">{submitError}</p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setClickedPos(null)}
                      className="border-brown-300 text-brown-600"
                    >
                      취소
                    </Button>
                    <Button
                      onClick={handleQuickSubmit}
                      disabled={submitting || !quickForm.name.trim()}
                      className="bg-warm-400 hover:bg-warm-500 text-white flex-1"
                    >
                      {submitting ? '등록 중...' : '등록'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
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
            <KakaoMap
              markers={[
                ...mapMarkers,
                ...(clickedPos ? [{ id: 'new-pin', latitude: clickedPos.lat, longitude: clickedPos.lng, name: quickForm.name || '새 맛집' }] : []),
              ]}
              onMapClick={addMode ? handleMapClick : undefined}
              className={`w-full h-full ${addMode ? 'cursor-crosshair' : ''}`}
            />

            {isMemberOrAdmin && (
              <div className="absolute top-3 right-3 flex gap-2">
                <Button
                  size="sm"
                  onClick={() => router.push('/restaurants/new')}
                  className="bg-warm-400 hover:bg-warm-500 text-white shadow-lg text-xs"
                >
                  + 등록
                </Button>
                <Button
                  size="sm"
                  onClick={() => { setAddMode(!addMode); setClickedPos(null); }}
                  className={addMode ? 'bg-olive-500 text-white shadow-lg text-xs' : 'bg-white border-brown-300 text-brown-700 shadow-lg text-xs'}
                >
                  {addMode ? '취소' : '찍기'}
                </Button>
              </div>
            )}

            {addMode && !clickedPos && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-brown-800 text-white px-3 py-1.5 rounded-full shadow-lg text-xs">
                지도를 클릭하세요
              </div>
            )}

            {clickedPos && (
              <div className="absolute bottom-14 left-3 right-3">
                <Card className="border-brown-200 shadow-xl">
                  <CardContent className="p-3 space-y-2">
                    <Input
                      placeholder="맛집 이름 *"
                      value={quickForm.name}
                      onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                      className="border-brown-200 text-sm"
                    />
                    <Select value={quickForm.category} onValueChange={(v) => setQuickForm({ ...quickForm, category: v as RestaurantCategory })}>
                      <SelectTrigger className="border-brown-200 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="추천 메뉴"
                      value={quickForm.recommendedMenu}
                      onChange={(e) => setQuickForm({ ...quickForm, recommendedMenu: e.target.value })}
                      className="border-brown-200 text-sm"
                    />
                    {submitError && <p className="text-xs text-red-500">{submitError}</p>}
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setClickedPos(null)} className="border-brown-300 text-brown-600">취소</Button>
                      <Button size="sm" onClick={handleQuickSubmit} disabled={submitting || !quickForm.name.trim()} className="bg-warm-400 text-white flex-1">
                        {submitting ? '등록 중...' : '등록'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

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
