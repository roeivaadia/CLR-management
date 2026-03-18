'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FarmField } from '@/types/farm';

// Fix Leaflet's broken default icons under webpack/Next.js
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

const circleColor: Record<RiskLevel, string> = {
  LOW: '#16a34a',
  MEDIUM: '#d97706',
  HIGH: '#dc2626',
};

export type FieldMarker = {
  field: FarmField;
  level: RiskLevel;
  riskScore: number;
};

type Props = {
  markers: FieldMarker[];
  centerLat: number;
  centerLon: number;
  onSelect: (id: string) => void;
};

function FlyTo({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], 13);
  }, [lat, lon, map]);
  return null;
}

export default function FieldMap({ markers, centerLat, centerLon, onSelect }: Props) {
  return (
    <MapContainer
      center={[centerLat, centerLon]}
      zoom={13}
      className="h-full w-full"
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FlyTo lat={centerLat} lon={centerLon} />

      {markers.map(({ field, level, riskScore }) => {
        const color = circleColor[level];
        return (
          <div key={field.id}>
            <Circle
              center={[field.lat, field.lon]}
              radius={400}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.15, weight: 2 }}
              eventHandlers={{ click: () => onSelect(field.id) }}
            />
            <Marker
              position={[field.lat, field.lon]}
              eventHandlers={{ click: () => onSelect(field.id) }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{field.fieldName}</p>
                  <p className="text-gray-500">{field.farmerName}</p>
                  <p className="mt-1">
                    Risk: <span className="font-semibold">{level}</span>
                  </p>
                  <p>Score: {riskScore.toFixed(0)} / 100</p>
                </div>
              </Popup>
            </Marker>
          </div>
        );
      })}
    </MapContainer>
  );
}
