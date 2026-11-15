'use client';

import { useEffect, useRef, useState } from 'react';
import type { Coordinates } from '../types/location.types';
import { loadYandexMaps } from '../api/yandexMaps';

const initialCenter = { latitude: 60.062, longitude: 30.204 };
type MapInstance = {
  update: (options: { location: { center?: [number, number]; zoom?: number; duration?: number } }) => void;
  destroy: () => void;
  center: [number, number];
  zoom: number;
};

type Props = {
  center: Coordinates | null;
  onCenterChange: (coordinates: Coordinates) => void;
};

export default function YandexAddressMap({ center, onCenterChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const initialCenterRef = useRef(center);
  const mapRef = useRef<MapInstance | null>(null);
  const onCenterChangeRef = useRef(onCenterChange);
  const [mapError, setMapError] = useState('');
  const [mapReady, setMapReady] = useState(false);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    onCenterChangeRef.current = onCenterChange;
  }, [onCenterChange]);

  useEffect(() => {
    let active = true;

    async function initializeMap() {
      try {
        const maps = await loadYandexMaps();
        if (!active || !containerRef.current) return;

        const map = new maps.YMap(containerRef.current, {
          location: {
            center: initialCenterRef.current
              ? [initialCenterRef.current.longitude, initialCenterRef.current.latitude]
              : [initialCenter.longitude, initialCenter.latitude],
            zoom: 16,
          },
        });
        map.addChild(new maps.YMapDefaultSchemeLayer());
        map.addChild(new maps.YMapDefaultFeaturesLayer());
        map.addChild(new maps.YMapListener({
          onActionEnd: ({ location }) => {
            onCenterChangeRef.current({
              longitude: location.center[0],
              latitude: location.center[1],
            });
          },
        }));
        mapRef.current = map;
        setMapReady(true);
      } catch (error) {
        if (active) {
          setMapError(error instanceof Error ? error.message : 'Не удалось загрузить карту');
        }
      }
    }

    void initializeMap();
    return () => {
      active = false;
      mapRef.current?.destroy();
      mapRef.current = null;
    };
  }, []);

  const latitude = center?.latitude;
  const longitude = center?.longitude;
  useEffect(() => {
    if (latitude === undefined || longitude === undefined || !mapRef.current) return;
    const map = mapRef.current;
    const [currentLongitude, currentLatitude] = map.center;
    const centerChanged =
      Math.abs(currentLongitude - longitude) > 0.000001 ||
      Math.abs(currentLatitude - latitude) > 0.000001;

    // Map gestures also update `center` in the parent. Don't reapply the
    // location when the map is already there, or manual zoom gets reset.
    if (!centerChanged) return;

    map.update({
      location: {
        center: [longitude, latitude],
        zoom: Math.max(map.zoom, 16),
        duration: 350,
      },
    });
  }, [latitude, longitude]);

  const changeZoom = (difference: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.update({
      location: {
        center: map.center,
        zoom: Math.min(20, Math.max(3, map.zoom + difference)),
        duration: 200,
      },
    });
  };

  const locateMe = () => {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Браузер не поддерживает определение местоположения.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const nextCenter = {
          latitude: coords.latitude,
          longitude: coords.longitude,
        };
        onCenterChange(nextCenter);
        mapRef.current?.update({
          location: {
            center: [nextCenter.longitude, nextCenter.latitude],
            zoom: 17,
            duration: 350,
          },
        });
      },
      () => setLocationError('Не удалось получить местоположение. Разрешите доступ к геолокации.'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    );
  };

  return (
    <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-b-[1.75rem] bg-[#f4f2ed]">
      <div ref={containerRef} className="absolute inset-0" aria-label="Карта адреса доставки" />
      {!mapReady && !mapError && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#f4f2ed] text-sm text-gray-600">
          Загружаем карту…
        </div>
      )}
      {mapError && (
        <div role="alert" className="absolute inset-0 z-10 flex items-center justify-center bg-[#f4f2ed] p-6 text-center text-sm text-red-700">
          {mapError}
        </div>
      )}

      {!mapError && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-full">
          <div className="relative flex size-11 items-center justify-center rounded-full rounded-br-sm bg-[#ff693d] shadow-lg [transform:rotate(45deg)]">
            <span className="size-4 rounded-full bg-white [transform:rotate(-45deg)]" />
          </div>
        </div>
      )}

      <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
        <div className="overflow-hidden rounded-xl bg-white shadow-md">
          <button type="button" onClick={() => changeZoom(1)} aria-label="Приблизить карту" className="flex size-11 cursor-pointer items-center justify-center text-2xl hover:bg-gray-50">+</button>
          <div className="h-px bg-gray-100" />
          <button type="button" onClick={() => changeZoom(-1)} aria-label="Отдалить карту" className="flex size-11 cursor-pointer items-center justify-center text-2xl hover:bg-gray-50">−</button>
        </div>
        <button type="button" onClick={locateMe} aria-label="Определить моё местоположение" className="flex size-11 cursor-pointer items-center justify-center rounded-xl bg-white text-xl shadow-md hover:bg-gray-50">➤</button>
      </div>

      {locationError && (
        <p role="alert" className="absolute bottom-3 left-3 right-16 z-20 rounded-lg bg-white/95 p-2 text-xs text-red-700 shadow">
          {locationError}
        </p>
      )}
      <p className="pointer-events-none absolute bottom-2 left-3 z-10 rounded bg-white/80 px-2 py-1 text-[10px] text-gray-600">
        Карты © Яндекс
      </p>
    </div>
  );
}
