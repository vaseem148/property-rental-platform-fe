'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const homePin = L.divIcon({
  className: 'price-pin is-active',
  html: '<span>⌂</span>',
  iconSize: [0, 0],
});

function FollowPin({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.panTo([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

function ClickToPlace({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (event) => onPick(event.latlng.lat, event.latlng.lng) });
  return null;
}

/** A single pin; with `onPick`, clicking the map moves it (used by the listing form). */
export default function LocationMap({
  lat,
  lng,
  zoom = 14,
  onPick,
}: {
  lat: number;
  lng: number;
  zoom?: number;
  onPick?: (lat: number, lng: number) => void;
}) {
  return (
    <MapContainer center={[lat, lng]} zoom={zoom} scrollWheelZoom={false} className="size-full">
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <Marker position={[lat, lng]} icon={homePin} />
      <FollowPin lat={lat} lng={lng} />
      {onPick && <ClickToPlace onPick={onPick} />}
    </MapContainer>
  );
}
