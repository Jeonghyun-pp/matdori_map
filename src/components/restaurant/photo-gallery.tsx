'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { RestaurantPhotoWithProfile } from '@/lib/types/database';

interface PhotoGalleryProps {
  photos: RestaurantPhotoWithProfile[];
}

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<RestaurantPhotoWithProfile | null>(null);

  if (photos.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-3xl mb-2">📷</div>
        <p className="text-sm text-brown-400">아직 등록된 사진이 없어요</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {photos.map((photo) => (
          <button
            key={photo.id}
            onClick={() => setSelectedPhoto(photo)}
            className="group relative aspect-square rounded-lg overflow-hidden border border-brown-200"
          >
            <Image
              src={photo.image_url}
              alt={photo.caption || '맛집 사진'}
              fill
              className="object-cover group-hover:scale-105 transition-transform"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
              <p className="text-white text-xs font-medium">
                📸 {photo.profiles?.display_name}
              </p>
              <p className="text-white/70 text-[10px]">
                {new Date(photo.created_at).toLocaleDateString('ko-KR')}
              </p>
            </div>
          </button>
        ))}
      </div>

      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden">
          {selectedPhoto && (
            <div>
              <div className="relative aspect-video">
                <Image
                  src={selectedPhoto.image_url}
                  alt={selectedPhoto.caption || '맛집 사진'}
                  fill
                  className="object-contain bg-black"
                />
              </div>
              <div className="p-4 bg-white">
                {selectedPhoto.caption && (
                  <p className="text-brown-800 mb-2">{selectedPhoto.caption}</p>
                )}
                <div className="flex items-center gap-2 text-sm text-brown-500">
                  <span>📸 {selectedPhoto.profiles?.display_name}</span>
                  <span>·</span>
                  <span>{new Date(selectedPhoto.created_at).toLocaleDateString('ko-KR')}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
