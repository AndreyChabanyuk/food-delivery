import type { Coordinates, DeliveryAddress } from '../types/location.types';

type GeocodeRequest = { uri: string } | { query: string } | Coordinates;

export async function geocodeAddress(
  request: GeocodeRequest,
): Promise<DeliveryAddress | null> {
  const response = await fetch('/api/location/geocode', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    cache: 'no-store',
  });
  const payload = (await response.json().catch(() => null)) as
    | (DeliveryAddress & { message?: string | string[] })
    | { message?: string | string[] }
    | null;

  if (response.status === 404) return null;
  if (!response.ok) {
    const message = payload && 'message' in payload ? payload.message : undefined;
    throw new Error(
      Array.isArray(message)
        ? message[0]
        : message || 'Не удалось определить адрес',
    );
  }

  return payload as DeliveryAddress | null;
}
