'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function Header() {
  const { user, profile, loading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const navItems = [
    { href: '/map', label: '지도' },
    { href: '/members', label: '멤버' },
  ];

  const authNavItems = profile?.role === 'member' || profile?.role === 'admin'
    ? [{ href: '/restaurants/new', label: '맛집 등록' }]
    : [];

  const adminNavItems = profile?.role === 'admin'
    ? [{ href: '/admin', label: '관리자' }]
    : [];

  const allNavItems = [...navItems, ...authNavItems, ...adminNavItems];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-brown-200 bg-cream-50/95 backdrop-blur supports-[backdrop-filter]:bg-cream-50/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* 로고 */}
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🍽️</span>
          <span className="text-lg font-bold text-brown-800">맛도리원정대</span>
        </Link>

        {/* 데스크톱 네비게이션 */}
        <nav className="hidden md:flex items-center gap-1">
          {allNavItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button variant="ghost" className="text-brown-700 hover:text-warm-500 hover:bg-cream-200">
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        {/* 데스크톱 인증 */}
        <div className="hidden md:flex items-center gap-2">
          {loading ? (
            <div className="h-8 w-8 rounded-full bg-brown-100 animate-pulse" />
          ) : user && profile ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="relative h-9 w-9 rounded-full focus:outline-none">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={profile.avatar_url || undefined} />
                  <AvatarFallback className="bg-gold-400 text-brown-800 font-bold">
                    {profile.display_name[0]}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium text-brown-800">{profile.display_name}</p>
                  <p className="text-xs text-brown-500">{profile.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Link href={`/members/${profile.id}`} className="w-full">내 프로필</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-warm-500">
                  로그아웃
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button className="bg-warm-400 hover:bg-warm-500 text-white">
                로그인
              </Button>
            </Link>
          )}
        </div>

        {/* 모바일 메뉴 */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger className="md:hidden inline-flex items-center justify-center rounded-md h-10 w-10 text-brown-700 hover:bg-accent hover:text-accent-foreground">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" x2="20" y1="12" y2="12"/>
              <line x1="4" x2="20" y1="6" y2="6"/>
              <line x1="4" x2="20" y1="18" y2="18"/>
            </svg>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 bg-cream-50">
            <div className="flex flex-col gap-4 mt-8">
              {user && profile && (
                <div className="flex items-center gap-3 pb-4 border-b border-brown-200">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={profile.avatar_url || undefined} />
                    <AvatarFallback className="bg-gold-400 text-brown-800 font-bold">
                      {profile.display_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-brown-800">{profile.display_name}</p>
                    <p className="text-xs text-brown-500">{profile.role}</p>
                  </div>
                </div>
              )}

              {allNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-brown-700 hover:text-warm-500 py-2 text-lg"
                >
                  {item.label}
                </Link>
              ))}

              {user && profile && (
                <>
                  <Link
                    href={`/members/${profile.id}`}
                    onClick={() => setMobileOpen(false)}
                    className="text-brown-700 hover:text-warm-500 py-2 text-lg"
                  >
                    내 프로필
                  </Link>
                  <button
                    onClick={() => { handleSignOut(); setMobileOpen(false); }}
                    className="text-warm-500 py-2 text-lg text-left"
                  >
                    로그아웃
                  </button>
                </>
              )}

              {!user && (
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full bg-warm-400 hover:bg-warm-500 text-white">
                    로그인
                  </Button>
                </Link>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
