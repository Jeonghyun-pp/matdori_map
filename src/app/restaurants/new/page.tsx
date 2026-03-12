'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-provider';
import { PlaceSearch } from '@/components/map/place-search';
import { KakaoMap } from '@/components/map/kakao-map';
import { PhotoUpload } from '@/components/restaurant/photo-upload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PlaceResult } from '@/components/map/kakao-map';
import type { RestaurantCategory } from '@/lib/types/database';

const CATEGORIES: RestaurantCategory[] = [
  '한식', '중식', '일식', '양식', '카페', '분식', '치킨', '피자', '패스트푸드', '기타',
];

const PRICE_RANGES = ['~5천원', '5천~1만원', '1~2만원', '2~3만원', '3만원~'];

export default function NewRestaurantPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // 장소 정보
  const [selectedPlace, setSelectedPlace] = useState<PlaceResult | null>(null);
  const [latitude, setLatitude] = useState(37.5665);
  const [longitude, setLongitude] = useState(126.978);

  // 상세 정보
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [roadAddress, setRoadAddress] = useState('');
  const [category, setCategory] = useState<RestaurantCategory>('한식');
  const [description, setDescription] = useState('');
  const [recommendedMenu, setRecommendedMenu] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);

  const handlePlaceSelect = (place: PlaceResult) => {
    setSelectedPlace(place);
    setName(place.place_name);
    setAddress(place.address_name);
    setRoadAddress(place.road_address_name);
    setLatitude(parseFloat(place.y));
    setLongitude(parseFloat(place.x));
    setStep(2);
  };

  const handleDragEnd = (lat: number, lng: number) => {
    setLatitude(lat);
    setLongitude(lng);
  };

  const handleSubmit = async () => {
    if (!profile) return;
    setError('');
    setSubmitting(true);

    const supabase = createClient();

    // 맛집 등록
    const { data: restaurant, error: insertError } = await supabase
      .from('restaurants')
      .insert({
        name,
        address,
        road_address: roadAddress || null,
        latitude,
        longitude,
        category,
        one_line_description: description || null,
        recommended_menu: recommendedMenu || null,
        price_range: priceRange || null,
        visit_date: visitDate || null,
        created_by: profile.id,
      })
      .select()
      .single();

    if (insertError || !restaurant) {
      setError('맛집 등록에 실패했습니다: ' + (insertError?.message || ''));
      setSubmitting(false);
      return;
    }

    // 사진 업로드
    for (const photo of photos) {
      const fileExt = photo.name.split('.').pop();
      const fileName = `${profile.id}/${restaurant.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('restaurant-photos')
        .upload(fileName, photo);

      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage
          .from('restaurant-photos')
          .getPublicUrl(fileName);

        await supabase.from('restaurant_photos').insert({
          restaurant_id: restaurant.id,
          uploaded_by: profile.id,
          image_url: publicUrl,
        });
      }
    }

    router.push(`/restaurants/${restaurant.id}`);
  };

  if (!profile || (profile.role !== 'member' && profile.role !== 'admin')) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-brown-800 mb-2">권한이 필요합니다</h1>
        <p className="text-brown-500">승인된 멤버만 맛집을 등록할 수 있습니다.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-brown-800 mb-6">맛집 등록</h1>

      {/* 스텝 인디케이터 */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= s ? 'bg-warm-400 text-white' : 'bg-brown-100 text-brown-400'
            }`}>
              {s}
            </div>
            {s < 3 && (
              <div className={`w-12 h-0.5 ${step > s ? 'bg-warm-400' : 'bg-brown-100'}`} />
            )}
          </div>
        ))}
        <span className="text-sm text-brown-500 ml-2">
          {step === 1 ? '장소 검색' : step === 2 ? '위치 확인' : '상세 정보'}
        </span>
      </div>

      {/* Step 1: 장소 검색 */}
      {step === 1 && (
        <Card className="border-brown-200">
          <CardHeader>
            <CardTitle className="text-brown-800">장소를 검색하세요</CardTitle>
          </CardHeader>
          <CardContent>
            <PlaceSearch onSelect={handlePlaceSelect} />
          </CardContent>
        </Card>
      )}

      {/* Step 2: 지도 확인 */}
      {step === 2 && (
        <Card className="border-brown-200">
          <CardHeader>
            <CardTitle className="text-brown-800">위치를 확인하세요</CardTitle>
            <p className="text-sm text-brown-500">마커를 드래그하여 정확한 위치로 조정할 수 있습니다</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-64 rounded-lg overflow-hidden border border-brown-200">
              <KakaoMap
                center={{ lat: latitude, lng: longitude }}
                level={3}
                markers={[{ id: 'new', latitude, longitude, name }]}
                draggableMarker
                onDragEnd={handleDragEnd}
                className="w-full h-full"
              />
            </div>
            <div className="bg-cream-100 p-3 rounded-lg">
              <p className="font-medium text-brown-800">{name}</p>
              <p className="text-sm text-brown-500">{roadAddress || address}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="border-brown-300 text-brown-600">
                이전
              </Button>
              <Button onClick={() => setStep(3)} className="bg-warm-400 hover:bg-warm-500 text-white flex-1">
                다음
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: 상세 정보 */}
      {step === 3 && (
        <Card className="border-brown-200">
          <CardHeader>
            <CardTitle className="text-brown-800">상세 정보를 입력하세요</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-brown-700">맛집 이름</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-brown-200"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-brown-700">카테고리</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as RestaurantCategory)}>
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

            <div className="space-y-2">
              <Label className="text-brown-700">추천 메뉴</Label>
              <Input
                placeholder="대표 추천 메뉴"
                value={recommendedMenu}
                onChange={(e) => setRecommendedMenu(e.target.value)}
                className="border-brown-200"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-brown-700">가격대</Label>
              <Select value={priceRange} onValueChange={(v) => setPriceRange(v || '')}>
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

            <div className="space-y-2">
              <Label className="text-brown-700">한 줄 설명</Label>
              <Textarea
                placeholder="이 맛집을 한 줄로 소개해주세요"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border-brown-200 min-h-[60px]"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-brown-700">방문일 (선택)</Label>
              <Input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="border-brown-200"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-brown-700">사진</Label>
              <PhotoUpload photos={photos} onChange={setPhotos} />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 p-2 rounded">{error}</p>
            )}

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={() => setStep(2)} className="border-brown-300 text-brown-600">
                이전
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitting || !name.trim()}
                className="bg-warm-400 hover:bg-warm-500 text-white flex-1"
              >
                {submitting ? '등록 중...' : '맛집 등록'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
