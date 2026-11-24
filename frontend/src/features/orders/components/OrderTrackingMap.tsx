'use client'

import { useEffect, useRef, useState } from 'react'
import { loadYandexMaps } from '@/features/location/api/yandexMaps'

type Point = { latitude: number; longitude: number }
type CourierTransport = 'FOOT' | 'BICYCLE' | 'SCOOTER' | 'CAR'
type CachedRoute = {
  key: string
  coordinates: [number, number][]
  origin: Point
  requestedAt: number
  isFallback: boolean
}
type Props = {
  restaurant: Point
  destination: Point
  courier: Point
  courierName: string
  courierTransport: CourierTransport
  destinationLabel?: string
  pickedUp: boolean
}

function distanceInMeters(a: Point, b: Point) {
  const radians = (degrees: number) => degrees * Math.PI / 180
  const latitudeDelta = radians(b.latitude - a.latitude)
  const longitudeDelta = radians(b.longitude - a.longitude)
  const value = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) *
    Math.sin(longitudeDelta / 2) ** 2
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
}

function marker(label: string, color: string) {
  const element = document.createElement('div')
  element.className = 'order-map-marker'
  element.style.setProperty('--marker-color', color)
  element.textContent = label
  return element
}

export default function OrderTrackingMap({ restaurant, destination, courier, courierName, courierTransport, destinationLabel = 'Вы', pickedUp }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const routeCacheRef = useRef<CachedRoute | null>(null)
  const [error, setError] = useState('')
  const distanceToDestination = pickedUp
    ? distanceInMeters(courier, destination)
    : distanceInMeters(courier, restaurant) + distanceInMeters(restaurant, destination)
  const etaMinutes = Math.max(3, Math.ceil(distanceToDestination * 1.4 / 300) + (pickedUp ? 0 : 5))
  const courierLatitude = courier.latitude
  const courierLongitude = courier.longitude
  const destinationLatitude = destination.latitude
  const destinationLongitude = destination.longitude
  const restaurantLatitude = restaurant.latitude
  const restaurantLongitude = restaurant.longitude

  useEffect(() => {
    let active = true
    let destroy: (() => void) | undefined

    void loadYandexMaps({ requireSuggest: false }).then(async (maps) => {
      if (!active || !containerRef.current) return
      const courierPoint: [number, number] = [courierLongitude, courierLatitude]
      const courierOrigin = { latitude: courierLatitude, longitude: courierLongitude }
      const destinationPoint: [number, number] = [destinationLongitude, destinationLatitude]
      const restaurantPoint: [number, number] = [restaurantLongitude, restaurantLatitude]
      const routeType = courierTransport === 'FOOT' ? 'walking' : 'driving'
      const routeKey = [pickedUp, routeType, ...restaurantPoint, ...destinationPoint].join(':')
      const cachedRoute = routeCacheRef.current
      const movedSinceRoute = cachedRoute
        ? distanceInMeters(courierOrigin, cachedRoute.origin)
        : Number.POSITIVE_INFINITY
      const shouldRequestRoute = !cachedRoute || cachedRoute.key !== routeKey ||
        (Date.now() - cachedRoute.requestedAt >= 60_000 && (movedSinceRoute >= 200 || cachedRoute.isFallback))
      const fallbackCoordinates: [number, number][] = pickedUp
        ? [courierPoint, destinationPoint]
        : [courierPoint, restaurantPoint, destinationPoint]
      const routeCoordinates = cachedRoute?.key === routeKey
        ? cachedRoute.coordinates
        : fallbackCoordinates
      const points: Point[] = pickedUp
        ? [{ latitude: courierLatitude, longitude: courierLongitude }, { latitude: destinationLatitude, longitude: destinationLongitude }]
        : [{ latitude: restaurantLatitude, longitude: restaurantLongitude }, { latitude: courierLatitude, longitude: courierLongitude }, { latitude: destinationLatitude, longitude: destinationLongitude }]
      const center: [number, number] = [
        points.reduce((sum, point) => sum + point.longitude, 0) / points.length,
        points.reduce((sum, point) => sum + point.latitude, 0) / points.length,
      ]
      const map = new maps.YMap(containerRef.current, { location: { center, zoom: 12 } })
      map.addChild(new maps.YMapDefaultSchemeLayer())
      map.addChild(new maps.YMapDefaultFeaturesLayer())
      const routeLine = new maps.YMapFeature({
        geometry: {
          type: 'LineString',
          coordinates: routeCoordinates,
        },
        style: { stroke: [{ color: '#f97316', width: 4 }] },
      })
      map.addChild(routeLine)
      if (!pickedUp) {
        map.addChild(new maps.YMapMarker({
          coordinates: restaurantPoint,
        }, marker('Ресторан', '#2563eb')))
      }
      map.addChild(new maps.YMapMarker({
        coordinates: courierPoint,
      }, marker(courierName, '#f97316')))
      map.addChild(new maps.YMapMarker({
        coordinates: destinationPoint,
      }, marker(destinationLabel, '#16a34a')))
      destroy = () => map.destroy()
      if (shouldRequestRoute) {
        const requestedAt = Date.now()
        try {
          const routes = await maps.route({
            points: pickedUp
              ? [courierPoint, destinationPoint]
              : [courierPoint, restaurantPoint, destinationPoint],
            type: routeType,
            bounds: true,
          })
          const route = routes[0]?.toRoute()
          const coordinates = route?.geometry.coordinates
          if (!coordinates?.length) throw new Error('Маршрут не найден')
          if (!active) return
          routeLine.update({ geometry: { type: 'LineString', coordinates } })
          routeCacheRef.current = { key: routeKey, coordinates, origin: courierOrigin, requestedAt, isFallback: false }
          setError('')
        } catch {
          if (!active) return
          routeCacheRef.current = { key: routeKey, coordinates: fallbackCoordinates, origin: courierOrigin, requestedAt, isFallback: true }
          setError('Не удалось построить маршрут. Показана примерная линия между точками.')
        }
      }
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Не удалось загрузить карту')
    })

    return () => {
      active = false
      destroy?.()
    }
  }, [courierLatitude, courierLongitude, courierName, courierTransport, destinationLabel, destinationLatitude, destinationLongitude, pickedUp, restaurantLatitude, restaurantLongitude])

  return (
    <div className="relative mt-3 h-64 overflow-hidden rounded-xl bg-[#f4f2ed]">
      <div ref={containerRef} className="absolute inset-0" aria-label="Карта доставки" />
      <p className="absolute right-2 top-2 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium shadow">Ориентировочно {etaMinutes} мин. по координатам</p>
      {error && <p role="status" className="absolute left-2 top-2 max-w-[75%] rounded-lg bg-white/95 p-2 text-xs text-gray-600 shadow">{error}</p>}
      <div className="pointer-events-none absolute bottom-2 left-2 flex flex-wrap gap-2 rounded-lg bg-white/95 p-2 text-xs shadow">
        {!pickedUp && <span><i className="mr-1 inline-block size-2 rounded-full bg-blue-600" />Ресторан</span>}
        <span><i className="mr-1 inline-block size-2 rounded-full bg-orange-500" />Курьер</span>
        <span><i className="mr-1 inline-block size-2 rounded-full bg-green-600" />{destinationLabel}</span>
      </div>
    </div>
  )
}
