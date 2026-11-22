type YandexCoordinates = [number, number];

export type YandexSuggestion = {
  title: { text: string };
  subtitle?: { text: string };
  address?: {
    formattedAddress?: string;
    component?: { name: string; kind: string[] }[];
  };
  uri?: string;
};

type YandexMapInstance = {
  addChild: (child: unknown) => void;
  update: (options: {
    location: { center?: YandexCoordinates; zoom?: number; duration?: number };
  }) => void;
  destroy: () => void;
  center: YandexCoordinates;
  zoom: number;
};

type YandexMapEvent = {
  location: { center: YandexCoordinates };
};

type YandexLineGeometry = {
  type: 'LineString';
  coordinates: YandexCoordinates[];
};

type YandexRouteFeature = {
  geometry: YandexLineGeometry;
};

export type YandexMapsApi = {
  ready: Promise<void>;
  YMap: new (
    container: HTMLElement,
    options: { location: { center: YandexCoordinates; zoom: number } },
  ) => YandexMapInstance;
  YMapDefaultSchemeLayer: new (props?: Record<string, never>) => unknown;
  YMapDefaultFeaturesLayer: new (props?: Record<string, never>) => unknown;
  YMapMarker: new (props: {
    coordinates: YandexCoordinates;
    source?: string;
  }, element?: HTMLElement) => unknown;
  YMapFeature: new (props: {
    geometry: YandexLineGeometry;
    style: { stroke: Array<{ color: string; width: number }> };
  }) => { update: (props: { geometry: YandexLineGeometry }) => void };
  route: (options: {
    points: YandexCoordinates[];
    type: 'driving' | 'walking';
    bounds?: boolean;
  }) => Promise<Array<{ toRoute: () => YandexRouteFeature }>>;
  YMapListener: new (props: {
    onActionEnd: (event: YandexMapEvent) => void;
  }) => unknown;
  suggest: (options: {
    text: string;
    limit?: number;
    types?: string[];
    center?: YandexCoordinates;
  }) => Promise<YandexSuggestion[]>;
  getDefaultConfig: () => {
    setApikeys: (keys: { suggest?: string; router?: string }) => void;
  };
};

declare global {
  interface Window {
    ymaps3?: YandexMapsApi;
  }
}

let mapsPromise: Promise<YandexMapsApi> | undefined;
const mapsLoadTimeoutMessage = '\u042F\u043D\u0434\u0435\u043A\u0441 \u041A\u0430\u0440\u0442\u044B \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B\u0438 \u0437\u0430 20 \u0441\u0435\u043A\u0443\u043D\u0434. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0434\u043E\u0441\u0442\u0443\u043F \u043A JavaScript API \u0438 HTTP Referer localhost \u0434\u043B\u044F \u043A\u043B\u044E\u0447\u0430 MAPS.';

export async function loadYandexMaps(options: { requireSuggest?: boolean } = {}): Promise<YandexMapsApi> {
  const mapsKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY;
  const suggestKey = process.env.NEXT_PUBLIC_YANDEX_SUGGEST_API_KEY;
  const routerKey = process.env.NEXT_PUBLIC_YANDEX_ROUTER_API_KEY;

  if (!mapsKey || (options.requireSuggest !== false && !suggestKey)) {
    throw new Error(
      'Для выбора адреса настройте ключи Яндекс Карт в frontend/.env.local. См. frontend/.env.example.',
    );
  }

  if (!mapsPromise) {
    mapsPromise = new Promise<YandexMapsApi>((resolve, reject) => {
      const finishLoading = async () => {
        const maps = window.ymaps3;
        if (!maps) {
          reject(new Error('Не удалось загрузить Яндекс Карты'));
          return;
        }

        try {
          await maps.ready;
          if (suggestKey || routerKey) {
            maps.getDefaultConfig().setApikeys({
              ...(suggestKey ? { suggest: suggestKey } : {}),
              ...(routerKey ? { router: routerKey } : {}),
            });
          }
          resolve(maps);
        } catch {
          reject(new Error('Не удалось инициализировать Яндекс Карты'));
        }
      };

      if (window.ymaps3) {
        void finishLoading();
        return;
      }

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[data-yandex-maps="true"]',
      );
      const script = existingScript ?? document.createElement('script');
      script.addEventListener('load', () => void finishLoading(), { once: true });
      script.addEventListener(
        'error',
        () => reject(new Error('Не удалось загрузить Яндекс Карты')),
        { once: true },
      );

      if (!existingScript) {
        script.dataset.yandexMaps = 'true';
        script.src = `https://api-maps.yandex.ru/v3/?apikey=${encodeURIComponent(mapsKey)}&lang=ru_RU`;
        script.async = true;
        document.head.appendChild(script);
      }
    }).catch((error: unknown) => {
      mapsPromise = undefined;
      throw error;
    });
  }

  let timeoutId: number | undefined;
  const timeout = new Promise<YandexMapsApi>((_, reject) => {
    timeoutId = window.setTimeout(
      () => reject(new Error(mapsLoadTimeoutMessage)),
      20_000,
    );
  });

  return Promise.race([mapsPromise, timeout])
    .catch((error: unknown) => {
      mapsPromise = undefined;
      throw error;
    })
    .finally(() => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    });
}

