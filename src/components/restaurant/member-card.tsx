import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Profile } from '@/lib/types/database';

interface MemberCardProps {
  member: Profile;
}

export function MemberCard({ member }: MemberCardProps) {
  return (
    <Link href={`/members/${member.id}`}>
      <div className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-cream-100 transition-colors">
        <Avatar className="h-16 w-16">
          <AvatarImage src={member.avatar_url || undefined} />
          <AvatarFallback className="bg-gold-400 text-brown-800 text-xl font-bold">
            {member.display_name[0]}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium text-brown-800">{member.display_name}</span>
        {member.bio && (
          <span className="text-xs text-brown-500 text-center line-clamp-1">{member.bio}</span>
        )}
      </div>
    </Link>
  );
}
