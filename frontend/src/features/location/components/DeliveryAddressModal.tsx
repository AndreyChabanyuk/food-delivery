'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { geocodeAddress } from '../api/geocoding';
import { loadYandexMaps } from '../api/yandexMaps';
import type { YandexSuggestion } from '../api/yandexMaps';
import type { Coordinates, DeliveryAddress } from '../types/location.types';
import YandexAddressMap from './YandexAddressMap';

type Props = {
  initialAddress: DeliveryAddress | null;
  onClose: () => void;
  onConfirm: (address: DeliveryAddress) => void;
};

const addressSearchCenter: [number, number] = [30.204, 60.062];

function suggestionLabel(suggestion: YandexSuggestion) {
  return suggestion.title.text;
}

export default function DeliveryAddressModal({ initialAddress, onClose, onConfirm }: Props) {
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState(initialAddress?.formattedAddress ?? '');
  const [suggestions, setSuggestions] = useState<YandexSuggestion[]>([]);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(initialAddress ?? null);
  const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress | null>(initialAddress);
  const [isSearching, setIsSearching] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [error, setError] = useState('');
  const [searchError, setSearchError] = useState('');
  const requestId = useRef(0);
  const reverseRequestId = useRef(0);
  const reverseTimer = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  const suppressNextSearch = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (reverseTimer.current !== null) window.clearTimeout(reverseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (suppressNextSearch.current) {
      suppressNextSearch.current = false;
      setSuggestions([]);
      setIsSearching(false);
      return;
    }
    const searchText = query.trim();
    const currentRequestId = ++requestId.current;
    setSearchError('');
    setSuggestions([]);
    if (searchText.length < 3) {
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timeout = window.setTimeout(() => {
      void loadYandexMaps()
        .then((maps) => maps.suggest({
          text: searchText,
          limit: 6,
          types: ['house', 'street', 'locality'],
          center: addressSearchCenter,
        }))
        .then((results) => {
          if (requestId.current === currentRequestId) setSuggestions(results);
        })
        .catch((cause: unknown) => {
          if (requestId.current === currentRequestId) {
            setSearchError(cause instanceof Error ? cause.message : 'Не удалось найти адрес');
          }
        })
        .finally(() => {
          if (requestId.current === currentRequestId) setIsSearching(false);
        });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [query]);

  const setAddressFromSuggestion = async (suggestion: YandexSuggestion) => {
    setError('');
    setSearchError('');
    setIsSearching(true);
    setSuggestions([]);
    const currentRequestId = ++requestId.current;

    try {
      const result = await geocodeAddress(
        suggestion.uri
          ? { uri: suggestion.uri }
          : { query: [suggestion.title.text, suggestion.subtitle?.text].filter(Boolean).join(', ') },
      );
      if (!result) {
        setError('Не удалось определить точку дома. Выберите её на карте.');
        return;
      }

      const address = {
        ...result,
        formattedAddress: result.formattedAddress || suggestionLabel(suggestion),
      };
      suppressNextSearch.current = true;
      setQuery(address.formattedAddress);
      setCoordinates({ latitude: result.latitude, longitude: result.longitude });
      setSelectedAddress(address);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось выбрать этот адрес');
    } finally {
      if (requestId.current === currentRequestId) setIsSearching(false);
    }
  };

  const handleMapCenterChange = (nextCoordinates: Coordinates) => {
    setCoordinates(nextCoordinates);
    setSelectedAddress(null);
    setIsReverseGeocoding(true);
    setError('');
    const currentRequestId = ++reverseRequestId.current;
    if (reverseTimer.current !== null) window.clearTimeout(reverseTimer.current);

    reverseTimer.current = window.setTimeout(() => {
      void geocodeAddress(nextCoordinates)
        .then((address) => {
          if (reverseRequestId.current !== currentRequestId) return;
          if (!address) {
            setError('Не удалось определить адрес рядом с меткой. Переместите её к дому.');
            return;
          }
          suppressNextSearch.current = true;
          setQuery(address.formattedAddress);
          setSelectedAddress({ ...address, ...nextCoordinates });
        })
        .catch((cause: unknown) => {
          if (reverseRequestId.current === currentRequestId) {
            setError(cause instanceof Error ? cause.message : 'Не удалось определить адрес точки');
          }
        })
        .finally(() => {
          if (reverseRequestId.current === currentRequestId) setIsReverseGeocoding(false);
        });
    }, 500);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setCoordinates(null);
    setSelectedAddress(null);
    setError('');
  };

  const handleConfirm = () => {
    if (!selectedAddress || !coordinates) {
      setError('Выберите адрес из подсказок или переместите карту на нужный дом.');
      return;
    }
    if (!selectedAddress.street || !selectedAddress.house) {
      setError('Уточните улицу и номер дома по подсказкам или выберите дом на карте.');
      return;
    }
    onConfirm({ ...selectedAddress, ...coordinates });
  };

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100001] flex items-center justify-center overflow-y-auto bg-black/55 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delivery-address-title"
        className="flex min-h-0 w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-[2rem]"
        style={{
          height: 'min(84dvh, 52rem)',
          maxHeight: 'calc(100dvh - 1.5rem)',
        }}
      >
        <div className="relative z-20 p-4 pb-3 sm:px-6 sm:pt-5">
          <button type="button" onClick={onClose} aria-label="Закрыть окно выбора адреса" className="absolute right-4 top-4 cursor-pointer rounded-full p-2 text-2xl leading-none hover:bg-gray-100 sm:right-6 sm:top-5">×</button>
          <h2 id="delivery-address-title" className="pr-10 text-2xl font-bold sm:text-3xl">Укажите адрес доставки</h2>
          <p className="mt-1 max-w-3xl text-sm leading-5 text-gray-500 sm:text-base">
            Найдём дом, покажем его на карте и передадим точку курьеру вместе с заказом.
          </p>

          <div className="relative mt-4 flex flex-col gap-2 sm:flex-row">
            <label className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl bg-[#f3f2f0] px-4">
              <span aria-hidden="true" className="text-2xl leading-none">⌕</span>
              <input
                autoFocus
                value={query}
                onChange={(event) => handleQueryChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setSuggestions([]);
                  if (event.key === 'Enter' && suggestions[0]) {
                    event.preventDefault();
                    void setAddressFromSuggestion(suggestions[0]);
                  }
                }}
                placeholder="Город, улица и дом"
                autoComplete="street-address"
                role="combobox"
                aria-label="Адрес доставки"
                aria-autocomplete="list"
                aria-controls="delivery-address-suggestions"
                aria-expanded={suggestions.length > 0}
                className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-lg"
              />
              {query && (
                <button type="button" onClick={() => handleQueryChange('')} aria-label="Очистить адрес" className="cursor-pointer p-1 text-2xl leading-none text-gray-400 hover:text-gray-700">×</button>
              )}
            </label>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!selectedAddress || !coordinates || isReverseGeocoding}
              className="min-h-14 cursor-pointer rounded-2xl bg-[#ff8500] px-8 text-lg font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300 sm:min-w-48"
            >
              Подтвердить адрес
            </button>

            {suggestions.length > 0 && (
              <ul id="delivery-address-suggestions" role="listbox" className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-auto rounded-2xl border border-gray-100 bg-white p-2 shadow-xl sm:right-52">
                {suggestions.map((suggestion, index) => (
                  <li key={`${suggestion.uri ?? suggestion.title.text}-${index}`} role="option" aria-selected="false">
                    <button type="button" onClick={() => void setAddressFromSuggestion(suggestion)} className="flex w-full cursor-pointer flex-col items-start rounded-xl px-3 py-3 text-left hover:bg-orange-50">
                      <span className="font-medium">{suggestion.title.text}</span>
                      {suggestion.subtitle?.text && <span className="mt-0.5 text-sm text-gray-500">{suggestion.subtitle.text}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-2 min-h-6" aria-live="polite">
            {(searchError || error) && (
              <p role="alert" className="text-sm text-red-600">{error || searchError}</p>
            )}
            {!isSearching && !isReverseGeocoding && !searchError && !error &&
              query.trim().length >= 3 && !suggestions.length && !selectedAddress && (
                <p className="text-sm text-gray-500">Не нашли подходящий дом? Передвиньте карту на нужное место.</p>
              )}
          </div>
        </div>

        <YandexAddressMap center={coordinates} onCenterChange={handleMapCenterChange} />
      </section>
    </div>,
    document.body,
  );
}
