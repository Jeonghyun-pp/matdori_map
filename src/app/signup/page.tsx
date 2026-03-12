'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.');
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4">
        <Card className="w-full max-w-md border-brown-200 bg-white text-center">
          <CardHeader>
            <div className="text-5xl mb-2">🎉</div>
            <CardTitle className="text-2xl text-brown-800">회원가입 완료!</CardTitle>
            <CardDescription className="text-brown-500">
              관리자의 승인을 기다려주세요.
              <br />
              승인 후 맛집을 등록하고 리뷰를 작성할 수 있습니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => router.push('/login')}
              className="bg-warm-400 hover:bg-warm-500 text-white"
            >
              로그인 페이지로
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4">
      <Card className="w-full max-w-md border-brown-200 bg-white">
        <CardHeader className="text-center">
          <div className="text-4xl mb-2">✨</div>
          <CardTitle className="text-2xl text-brown-800">회원가입</CardTitle>
          <CardDescription className="text-brown-500">
            맛도리원정대에 가입하고 맛집을 함께 기록하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName" className="text-brown-700">닉네임</Label>
              <Input
                id="displayName"
                type="text"
                placeholder="맛도리원정대에서 사용할 이름"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="border-brown-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-brown-700">이메일</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="border-brown-200"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-brown-700">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="6자 이상"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="border-brown-200"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 p-2 rounded">{error}</p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-warm-400 hover:bg-warm-500 text-white"
            >
              {loading ? '가입 중...' : '회원가입'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-brown-500">
            이미 계정이 있으신가요?{' '}
            <Link href="/login" className="text-warm-500 hover:underline font-medium">
              로그인
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
