import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { RestaurantWithProfile } from '@/lib/types/database';

interface RestaurantCardProps {
  restaurant: RestaurantWithProfile;
  compact?: boolean;
}

export function RestaurantCard({ restaurant, compact = false }: RestaurantCardProps) {
  return (
    <Link href={`/restaurants/${restaurant.id}`}>
      <Card className="group overflow-hidden border-brown-200 hover:border-warm-300 hover:shadow-md transition-all bg-white">
        <CardContent className={compact ? 'p-3' : 'p-0'}>
          {!compact && (
            <div className="relative h-48 bg-cream-200 overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center text-6xl bg-gradient-to-br from-cream-100 to-cream-300">
                {getCategoryEmoji(restaurant.category)}
              </div>
              <Badge className="absolute top-3 left-3 bg-olive-500 text-white hover:bg-olive-600">
                {restaurant.category}
              </Badge>
            </div>
          )}

          <div className={compact ? '' : 'p-4'}>
            {compact && (
              <Badge variant="outline" className="mb-2 border-olive-300 text-olive-600 text-xs">
                {restaurant.category}
              </Badge>
            )}

            <h3 className="font-bold text-brown-800 group-hover:text-warm-500 transition-colors">
              {restaurant.name}
            </h3>

            {restaurant.recommended_menu && (
              <p className="text-sm text-brown-500 mt-1">
                추천: {restaurant.recommended_menu}
              </p>
            )}

            {restaurant.price_range && (
              <p className="text-xs text-brown-400 mt-1">
                💰 {restaurant.price_range}
              </p>
            )}

            <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-brown-100">
              <div className="h-5 w-5 rounded-full bg-gold-400 flex items-center justify-center text-[10px] text-brown-800 font-bold">
                {restaurant.profiles?.display_name?.[0] || '?'}
              </div>
              <span className="text-xs text-brown-500">
                {restaurant.profiles?.display_name || '알 수 없음'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    '한식': '🍚',
    '중식': '🥟',
    '일식': '🍣',
    '양식': '🍝',
    '카페': '☕',
    '분식': '🍜',
    '치킨': '🍗',
    '피자': '🍕',
    '패스트푸드': '🍔',
    '기타': '🍴',
  };
  return emojiMap[category] || '🍴';
}
