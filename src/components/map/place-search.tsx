'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { PlaceResult } from './kakao-map';

interface PlaceSearchProps {
  onSelect: (place: PlaceResult) => void;
}

export function PlaceSearch({ onSelect }: PlaceSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = () => {
    if (!query.trim() || !window.kakao?.maps) return;

    setSearching(true);
    window.kakao.maps.load(() => {
      const ps = new window.kakao.maps.services.Places();
      ps.keywordSearch(query, (data: PlaceResult[], status: string) => {
        if (status === window.kakao.maps.services.Status.OK) {
          setResults(data.slice(0, 10));
        } else {
          setResults([]);
        }
        setSearching(false);
      });
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          placeholder="맛집 이름 또는 주소 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="border-brown-200"
        />
        <Button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="bg-olive-500 hover:bg-olive-600 text-white shrink-0"
        >
          {searching ? '검색중...' : '검색'}
        </Button>
      </div>

      {results.length > 0 && (
        <div className="border border-brown-200 rounded-lg overflow-hidden max-h-60 overflow-y-auto">
          {results.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => {
                onSelect(place);
                setResults([]);
                setQuery(place.place_name);
              }}
              className="w-full text-left px-4 py-3 hover:bg-cream-100 border-b border-brown-100 last:border-0 transition-colors"
            >
              <p className="font-medium text-brown-800 text-sm">{place.place_name}</p>
              <p className="text-xs text-brown-500 mt-0.5">
                {place.road_address_name || place.address_name}
              </p>
              {place.category_group_name && (
                <p className="text-xs text-olive-500 mt-0.5">{place.category_group_name}</p>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
