'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    kakao: {
      maps: {
        load: (callback: () => void) => void;
        Map: new (container: HTMLElement, options: { center: InstanceType<typeof window.kakao.maps.LatLng>; level: number }) => KakaoMap;
        LatLng: new (lat: number, lng: number) => KakaoLatLng;
        Marker: new (options: { position: InstanceType<typeof window.kakao.maps.LatLng>; map?: KakaoMap }) => KakaoMarker;
        InfoWindow: new (options: { content: string; removable?: boolean }) => KakaoInfoWindow;
        event: {
          addListener: (target: unknown, type: string, callback: (...args: unknown[]) => void) => void;
        };
        services: {
          Places: new () => KakaoPlaces;
          Geocoder: new () => KakaoGeocoder;
          Status: { OK: string; ZERO_RESULT: string; ERROR: string };
        };
      };
    };
  }
}

interface KakaoMap {
  setCenter: (latlng: KakaoLatLng) => void;
  setLevel: (level: number) => void;
  getCenter: () => KakaoLatLng;
  panTo: (latlng: KakaoLatLng) => void;
}

interface KakaoLatLng {
  getLat: () => number;
  getLng: () => number;
}

interface KakaoMarker {
  setMap: (map: KakaoMap | null) => void;
  setPosition: (position: KakaoLatLng) => void;
  getPosition: () => KakaoLatLng;
  setDraggable: (draggable: boolean) => void;
}

interface KakaoInfoWindow {
  open: (map: KakaoMap, marker: KakaoMarker) => void;
  close: () => void;
}

interface KakaoPlaces {
  keywordSearch: (keyword: string, callback: (data: PlaceResult[], status: string) => void) => void;
}

interface KakaoGeocoder {
  addressSearch: (address: string, callback: (result: GeocoderResult[], status: string) => void) => void;
  coord2Address: (lng: number, lat: number, callback: (result: Array<{ address: { address_name: string }; road_address: { address_name: string } | null }>, status: string) => void) => void;
}

export interface PlaceResult {
  id: string;
  place_name: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
  category_group_name: string;
  phone: string;
}

interface GeocoderResult {
  x: string;
  y: string;
  address_name: string;
  road_address: { address_name: string } | null;
}

interface MarkerData {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  category?: string;
  recommended_menu?: string | null;
}

interface KakaoMapProps {
  center?: { lat: number; lng: number };
  level?: number;
  markers?: MarkerData[];
  onMarkerClick?: (id: string) => void;
  draggableMarker?: boolean;
  onDragEnd?: (lat: number, lng: number) => void;
  onMapClick?: (lat: number, lng: number) => void;
  className?: string;
}

export function KakaoMap({
  center = { lat: 37.5665, lng: 126.978 },
  level = 5,
  markers = [],
  onMarkerClick,
  draggableMarker = false,
  onDragEnd,
  onMapClick,
  className = 'w-full h-full min-h-[400px]',
}: KakaoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<KakaoMap | null>(null);
  const markersRef = useRef<KakaoMarker[]>([]);
  const infoWindowRef = useRef<KakaoInfoWindow | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const initMap = () => {
      if (!window.kakao?.maps) return;

      window.kakao.maps.load(() => {
        if (!mapRef.current) return;
        const kakaoMap = new window.kakao.maps.Map(mapRef.current, {
          center: new window.kakao.maps.LatLng(center.lat, center.lng),
          level,
        });
        setMap(kakaoMap);

        if (onMapClick) {
          window.kakao.maps.event.addListener(kakaoMap, 'click', (...args: unknown[]) => {
            const mouseEvent = args[0] as { latLng: KakaoLatLng };
            onMapClick(mouseEvent.latLng.getLat(), mouseEvent.latLng.getLng());
          });
        }
      });
    };

    if (window.kakao?.maps) {
      initMap();
    } else {
      const checkKakao = setInterval(() => {
        if (window.kakao?.maps) {
          clearInterval(checkKakao);
          initMap();
        }
      }, 100);
      return () => clearInterval(checkKakao);
    }
  }, [center.lat, center.lng, level]);

  // 마커 업데이트
  useEffect(() => {
    if (!map) return;

    // 기존 마커 제거
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    if (infoWindowRef.current) {
      infoWindowRef.current.close();
    }

    markers.forEach((data) => {
      const position = new window.kakao.maps.LatLng(data.latitude, data.longitude);
      const marker = new window.kakao.maps.Marker({
        position,
        map,
      });

      if (draggableMarker) {
        marker.setDraggable(true);
        window.kakao.maps.event.addListener(marker, 'dragend', () => {
          const pos = marker.getPosition();
          onDragEnd?.(pos.getLat(), pos.getLng());
        });
      }

      // 인포윈도우
      const infoContent = `
        <div style="padding:8px 12px;font-size:13px;font-family:sans-serif;max-width:200px;">
          <strong style="color:#3D2B1F;">${data.name}</strong>
          ${data.recommended_menu ? `<br/><span style="color:#6B5344;font-size:12px;">추천: ${data.recommended_menu}</span>` : ''}
        </div>
      `;
      const infoWindow = new window.kakao.maps.InfoWindow({ content: infoContent });

      window.kakao.maps.event.addListener(marker, 'click', () => {
        if (infoWindowRef.current) infoWindowRef.current.close();
        infoWindow.open(map, marker);
        infoWindowRef.current = infoWindow;
        onMarkerClick?.(data.id);
      });

      markersRef.current.push(marker);
    });
  }, [map, markers, draggableMarker, onDragEnd, onMarkerClick]);

  return <div ref={mapRef} className={className} />;
}
