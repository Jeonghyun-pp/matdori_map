'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/auth-provider';
import { ReviewCard } from './review-card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { RestaurantReviewWithProfile } from '@/lib/types/database';

interface ReviewSectionProps {
  restaurantId: string;
  initialReviews: RestaurantReviewWithProfile[];
}

export function ReviewSection({ restaurantId, initialReviews }: ReviewSectionProps) {
  const { profile } = useAuth();
  const [reviews, setReviews] = useState(initialReviews);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const canWrite = profile?.role === 'member' || profile?.role === 'admin';

  const handleSubmit = async () => {
    if (!content.trim() || !profile) return;
    setSubmitting(true);

    const supabase = createClient();
    const { data, error } = await supabase
      .from('restaurant_reviews')
      .insert({
        restaurant_id: restaurantId,
        author_id: profile.id,
        rating,
        content: content.trim(),
      })
      .select('*, profiles(id, display_name, avatar_url)')
      .single();

    if (!error && data) {
      setReviews((prev) => [data as unknown as RestaurantReviewWithProfile, ...prev]);
      setContent('');
      setRating(5);
      setShowForm(false);
    }

    setSubmitting(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-brown-800">
          리뷰 ({reviews.length})
        </h3>
        {canWrite && !showForm && (
          <Button
            onClick={() => setShowForm(true)}
            variant="outline"
            className="border-warm-300 text-warm-500 hover:bg-warm-50"
          >
            리뷰 작성
          </Button>
        )}
      </div>

      {showForm && (
        <div className="border border-brown-200 rounded-lg p-4 bg-white space-y-3">
          <div className="flex items-center gap-1">
            <span className="text-sm text-brown-700 mr-2">평점:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`text-xl ${star <= rating ? 'text-gold-500' : 'text-brown-200'}`}
              >
                ★
              </button>
            ))}
          </div>
          <Textarea
            placeholder="이 맛집에 대한 한마디를 남겨주세요"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="border-brown-200 min-h-[80px]"
          />
          <div className="flex gap-2 justify-end">
            <Button
              variant="ghost"
              onClick={() => { setShowForm(false); setContent(''); }}
              className="text-brown-500"
            >
              취소
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting || !content.trim()}
              className="bg-warm-400 hover:bg-warm-500 text-white"
            >
              {submitting ? '등록 중...' : '등록'}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
        {reviews.length === 0 && (
          <p className="text-center text-brown-400 py-8">아직 리뷰가 없어요</p>
        )}
      </div>
    </div>
  );
}
