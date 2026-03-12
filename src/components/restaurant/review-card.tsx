import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import type { RestaurantReviewWithProfile } from '@/lib/types/database';

interface ReviewCardProps {
  review: RestaurantReviewWithProfile;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

  return (
    <Card className="border-brown-200 bg-white">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarImage src={review.profiles?.avatar_url || undefined} />
            <AvatarFallback className="bg-gold-400 text-brown-800 text-xs font-bold">
              {review.profiles?.display_name?.[0] || '?'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm text-brown-800">
                {review.profiles?.display_name}
              </span>
              <span className="text-warm-400 text-sm tracking-tight">{stars}</span>
            </div>
            <p className="text-sm text-brown-700 mt-1">{review.content}</p>
            <p className="text-xs text-brown-400 mt-2">
              {new Date(review.created_at).toLocaleDateString('ko-KR')}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
