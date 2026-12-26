import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { GeocodeAddressDto } from './geocoding.dto';

type GeocoderComponent = { kind?: string; name?: string };
type YandexGeocoderResponse = {
  response?: {
    GeoObjectCollection?: {
      featureMember?: Array<{
        GeoObject?: {
          Point?: { pos?: string };
          metaDataProperty?: {
            GeocoderMetaData?: {
              text?: string;
              Address?: {
                formatted?: string;
                Components?: GeocoderComponent[];
              };
            };
          };
        };
      }>;
    };
  };
};

export type GeocodedAddress = {
  formattedAddress: string;
  city: string;
  street: string;
  house: string;
  longitude: number;
  latitude: number;
};

@Injectable()
export class GeocodingService {
  async geocode(input: GeocodeAddressDto): Promise<GeocodedAddress | null> {
    const hasLongitude = input.longitude !== undefined;
    const hasLatitude = input.latitude !== undefined;
    if (hasLongitude !== hasLatitude) {
      throw new BadRequestException('Передайте обе координаты адреса');
    }

    const hasCoordinates = hasLongitude && hasLatitude;
    const hasAddress = Boolean(input.uri || input.query?.trim());
    if (Number(hasCoordinates) + Number(hasAddress) !== 1) {
      throw new BadRequestException(
        'Передайте URI подсказки, текст адреса или пару координат',
      );
    }

    const apiKey = process.env.YANDEX_GEOCODER_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'На backend не настроен ключ API Геокодера Яндекса',
      );
    }

    const params = new URLSearchParams({
      apikey: apiKey,
      lang: 'ru_RU',
      format: 'json',
      results: '1',
    });
    if (input.uri) params.set('uri', input.uri);
    else if (input.query?.trim()) params.set('geocode', input.query.trim());
    else params.set('geocode', `${input.longitude},${input.latitude}`);

    let response: Response;
    try {
      response = await fetch(
        `https://geocode-maps.yandex.ru/v1/?${params.toString()}`,
        {
          signal: AbortSignal.timeout(8000),
          headers: {
            Referer:
              process.env.YANDEX_GEOCODER_REFERER ?? 'http://localhost:3000/',
          },
        },
      );
    } catch {
      throw new BadGatewayException(
        'Не удалось связаться с Геокодером Яндекса',
      );
    }

    if (!response.ok) {
      throw new BadGatewayException(
        response.status === 403
          ? 'Яндекс отклонил запрос Геокодера. Проверьте, что ключ привязан к API Геокодера и активен.'
          : `Геокодер Яндекса вернул ошибку ${response.status}`,
      );
    }

    const data = (await response.json()) as YandexGeocoderResponse;
    const feature =
      data.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject;
    const position = feature?.Point?.pos?.split(/\s+/).map(Number);
    if (
      !position ||
      position.length !== 2 ||
      position.some((value) => !Number.isFinite(value))
    ) {
      return null;
    }

    const address = feature?.metaDataProperty?.GeocoderMetaData?.Address;
    const components = address?.Components ?? [];
    const component = (kind: string) =>
      components.find((item) => item.kind?.toLowerCase() === kind)?.name ?? '';

    return {
      formattedAddress:
        address?.formatted ??
        feature?.metaDataProperty?.GeocoderMetaData?.text ??
        '',
      city: component('locality') || component('province'),
      street: component('street'),
      house: component('house'),
      longitude: position[0],
      latitude: position[1],
    };
  }
}
