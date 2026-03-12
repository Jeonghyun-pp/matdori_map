import { createClient } from '@/lib/supabase/server';
import { MemberCard } from '@/components/restaurant/member-card';

export default async function MembersPage() {
  const supabase = await createClient();

  const { data: members } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['member', 'admin'])
    .order('created_at', { ascending: true });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-brown-800 mb-8 text-center">원정대 멤버</h1>

      {members && members.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-w-4xl mx-auto">
          {members.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">👥</div>
          <p className="text-brown-500">아직 멤버가 없어요</p>
        </div>
      )}
    </div>
  );
}
