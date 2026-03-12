'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Restaurant, RestaurantCategory } from '@/lib/types/database';

const CATEGORIES: RestaurantCategory[] = [
  '한식', '중식', '일식', '양식', '카페', '분식', '치킨', '피자', '패스트푸드', '기타',
];
const PRICE_RANGES = ['~5천원', '5천~1만원', '1~2만원', '2~3만원', '3만원~'];

export default function EditRestaurantPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState<RestaurantCategory>('한식');
  const [description, setDescription] = useState('');
  const [recommendedMenu, setRecommendedMenu] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [visitDate, setVisitDate] = useState('');

  useEffect(() => {
    const fetchRestaurant = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .single();

      if (data) {
        setRestaurant(data);
        setName(data.name);
        setCategory(data.category as RestaurantCategory);
        setDescription(data.one_line_description || '');
        setRecommendedMenu(data.recommended_menu || '');
        setPriceRange(data.price_range || '');
        setVisitDate(data.visit_date || '');
      }
      setLoading(false);
    };

    fetchRestaurant();
  }, [id]);

  const canEdit = profile && restaurant && (
    profile.id === restaurant.created_by || profile.role === 'admin'
  );

  const handleSubmit = async () => {
    if (!canEdit) return;
    setSubmitting(true);
    setError('');

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from('restaurants')
      .update({
        name,
        category,
        one_line_description: description || null,
        recommended_menu: recommendedMenu || null,
        price_range: priceRange || null,
        visit_date: visitDate || null,
      })
      .eq('id', id);

    if (updateError) {
      setError('수정에 실패했습니다.');
      setSubmitting(false);
      return;
    }

    router.push(`/restaurants/${id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-brown-500">로딩 중...</p>
      </div>
    );
  }

  if (!canEdit) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-brown-800">수정 권한이 없습니다</h1>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-brown-800 mb-6">맛집 수정</h1>

      <Card className="border-brown-200">
        <CardHeader>
          <CardTitle className="text-brown-800">{restaurant?.name} 수정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-brown-700">맛집 이름</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="border-brown-200" />
          </div>

          <div className="space-y-2">
            <Label className="text-brown-700">카테고리</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as RestaurantCategory)}>
              <SelectTrigger className="border-brown-200"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-brown-700">추천 메뉴</Label>
            <Input value={recommendedMenu} onChange={(e) => setRecommendedMenu(e.target.value)} className="border-brown-200" />
          </div>

          <div className="space-y-2">
            <Label className="text-brown-700">가격대</Label>
            <Select value={priceRange} onValueChange={(v) => setPriceRange(v || '')}>
              <SelectTrigger className="border-brown-200"><SelectValue placeholder="선택" /></SelectTrigger>
              <SelectContent>
                {PRICE_RANGES.map((p) => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-brown-700">한 줄 설명</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="border-brown-200" />
          </div>

          <div className="space-y-2">
            <Label className="text-brown-700">방문일</Label>
            <Input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} className="border-brown-200" />
          </div>

          {error && <p className="text-sm text-red-500 bg-red-50 p-2 rounded">{error}</p>}

          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => router.back()} className="border-brown-300 text-brown-600">
              취소
            </Button>
            <Button onClick={handleSubmit} disabled={submitting} className="bg-warm-400 hover:bg-warm-500 text-white flex-1">
              {submitting ? '수정 중...' : '수정 완료'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
