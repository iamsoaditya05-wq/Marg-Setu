'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { categoryIcon } from '@/lib/utils';

interface Marker {
  id: string | number;
  lat: number;
  lng: number;
  color: string;
  title: string;
  type: string;
  data?: any;
}

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  markers?: Marker[];
  onMarkerClick?: (marker: Marker) => void;
}

export default function MapView({ center = [23.2599, 77.4126], zoom = 13, markers = [], onMarkerClick }: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<L.LayerGroup>(L.layerGroup());

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom,
      zoomControl: true,
      attributionControl: true,
    });

    // Dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '©OpenStreetMap, ©CARTO',
      maxZoom: 19,
    }).addTo(mapRef.current);

    layersRef.current.addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    layersRef.current.clearLayers();

    markers.forEach((marker) => {
      const icon = L.divIcon({
        html: `
          <div style="
            width: 32px; height: 32px;
            background: ${marker.color};
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 2px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.4);
            display: flex; align-items: center; justify-content: center;
          ">
            <div style="transform: rotate(45deg); font-size: 12px; margin-top: 2px;">
              ${marker.type === 'complaint' ? categoryIcon(marker.data?.category || '') :
                marker.type === 'traffic' ? '🚧' : '💨'}
            </div>
          </div>
        `,
        className: '',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });

      const leafletMarker = L.marker([marker.lat, marker.lng], { icon });

      const popupContent = `
        <div style="min-width: 180px; font-family: sans-serif;">
          <strong style="font-size: 13px;">${marker.title}</strong>
          ${marker.data?.address ? `<p style="font-size: 11px; color: #888; margin: 4px 0 0;">${marker.data.address}</p>` : ''}
          ${marker.data?.severity ? `<span style="font-size: 10px; background: ${marker.color}22; color: ${marker.color}; padding: 2px 6px; border-radius: 4px; display: inline-block; margin-top: 4px;">${marker.data.severity}</span>` : ''}
          ${marker.data?.status ? `<span style="font-size: 10px; margin-left: 4px; padding: 2px 6px; background: #1e293b; border-radius: 4px; display: inline-block;">${marker.data.status}</span>` : ''}
        </div>
      `;

      leafletMarker.bindPopup(popupContent);
      if (onMarkerClick) leafletMarker.on('click', () => onMarkerClick(marker));
      layersRef.current.addLayer(leafletMarker);
    });
  }, [markers]);

  return <div ref={mapContainerRef} className="w-full h-full rounded-2xl" style={{ minHeight: '400px' }} />;
}
