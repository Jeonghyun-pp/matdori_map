'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-provider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Profile, UserRole } from '@/lib/types/database';

export default function AdminUsersPage() {
  const { profile: adminProfile } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) setUsers(data);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const updateRole = async (userId: string, newRole: UserRole) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);

    if (!error) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    }
  };

  if (adminProfile?.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-brown-800">관리자 전용</h1>
      </div>
    );
  }

  const pendingUsers = users.filter((u) => u.role === 'pending');
  const activeUsers = users.filter((u) => u.role !== 'pending');

  const roleBadgeColor: Record<UserRole, string> = {
    pending: 'bg-gold-400 text-brown-800',
    member: 'bg-olive-500 text-white',
    admin: 'bg-warm-400 text-white',
  };

  const roleLabel: Record<UserRole, string> = {
    pending: '대기',
    member: '멤버',
    admin: '관리자',
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold text-brown-800 mb-6">사용자 관리</h1>

      {/* 대기 중인 사용자 */}
      {pendingUsers.length > 0 && (
        <Card className="border-warm-300 bg-warm-50 mb-8">
          <CardHeader>
            <CardTitle className="text-warm-600">
              ⏳ 승인 대기 ({pendingUsers.length}명)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-brown-200">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatar_url || undefined} />
                    <AvatarFallback className="bg-gold-400 text-brown-800 font-bold">
                      {user.display_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-brown-800">{user.display_name}</p>
                    <p className="text-xs text-brown-500">{user.email}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => updateRole(user.id, 'member')}
                    className="bg-olive-500 hover:bg-olive-600 text-white"
                  >
                    승인
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateRole(user.id, 'pending')}
                    className="border-red-300 text-red-500 hover:bg-red-50"
                  >
                    거절
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 활성 사용자 */}
      <Card className="border-brown-200">
        <CardHeader>
          <CardTitle className="text-brown-800">
            전체 사용자 ({activeUsers.length}명)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-brown-500 py-4">로딩 중...</p>
          ) : (
            <div className="space-y-2">
              {activeUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-cream-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatar_url || undefined} />
                      <AvatarFallback className="bg-gold-400 text-brown-800 font-bold">
                        {user.display_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-brown-800">{user.display_name}</p>
                      <p className="text-xs text-brown-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={roleBadgeColor[user.role as UserRole]}>
                      {roleLabel[user.role as UserRole]}
                    </Badge>
                    {user.id !== adminProfile?.id && (
                      <Select
                        value={user.role}
                        onValueChange={(v) => updateRole(user.id, v as UserRole)}
                      >
                        <SelectTrigger className="w-28 border-brown-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">대기</SelectItem>
                          <SelectItem value="member">멤버</SelectItem>
                          <SelectItem value="admin">관리자</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
