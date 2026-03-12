'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminPage() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ restaurants: 0, members: 0, pending: 0, reviews: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createClient();
      const [r, m, p, rv] = await Promise.all([
        supabase.from('restaurants').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).in('role', ['member', 'admin']),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'pending'),
        supabase.from('restaurant_reviews').select('id', { count: 'exact', head: true }),
      ]);
      setStats({
        restaurants: r.count || 0,
        members: m.count || 0,
        pending: p.count || 0,
        reviews: rv.count || 0,
      });
    };
    fetchStats();
  }, []);

  if (profile?.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-brown-800">관리자 전용</h1>
        <p className="text-brown-500 mt-2">관리자만 접근할 수 있습니다.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold text-brown-800 mb-6">관리자 대시보드</h1>

      {/* 통계 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: '등록 맛집', value: stats.restaurants, emoji: '🍽️', color: 'warm' },
          { label: '승인 멤버', value: stats.members, emoji: '👥', color: 'olive' },
          { label: '대기 사용자', value: stats.pending, emoji: '⏳', color: 'gold' },
          { label: '총 리뷰', value: stats.reviews, emoji: '📝', color: 'sky' },
        ].map((stat) => (
          <Card key={stat.label} className="border-brown-200">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-1">{stat.emoji}</div>
              <div className="text-2xl font-bold text-brown-800">{stat.value}</div>
              <div className="text-xs text-brown-500">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 바로가기 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/admin/users">
          <Card className="border-brown-200 hover:border-warm-300 hover:shadow-md transition-all cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-brown-800">
                👥 사용자 관리
                {stats.pending > 0 && (
                  <span className="bg-warm-400 text-white text-xs px-2 py-0.5 rounded-full">
                    {stats.pending} 대기
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-brown-500">사용자 승인, 역할 변경, 관리</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/map">
          <Card className="border-brown-200 hover:border-warm-300 hover:shadow-md transition-all cursor-pointer">
            <CardHeader>
              <CardTitle className="text-brown-800">🍽️ 맛집 관리</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-brown-500">맛집 수정 및 삭제</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
