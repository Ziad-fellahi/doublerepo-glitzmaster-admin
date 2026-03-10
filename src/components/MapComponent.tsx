"use client";

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapComponentProps {
  latitude: number;
  longitude: number;
  schoolName: string;
}

export default function MapComponent({
  latitude,
  longitude,
  schoolName,
}: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Initialiser la carte
    if (!map.current) {
      map.current = L.map(mapContainer.current).setView(
        [latitude, longitude],
        15
      );

      // Ajouter le layer OpenStreetMap
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map.current);
    } else {
      // Mettre à jour la vue de la carte
      map.current.setView([latitude, longitude], 15);
    }

    // Ajouter un marqueur
    if (map.current) {
      // Supprimer tous les marqueurs existants
      map.current.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          map.current!.removeLayer(layer);
        }
      });

      // Ajouter le nouveau marqueur avec une popup
      const marker = L.marker([latitude, longitude]).addTo(map.current);
      marker.bindPopup(`<b>${schoolName}</b>`).openPopup();
    }

    return () => {
      // Cleanup si nécessaire
    };
  }, [latitude, longitude, schoolName]);

  return (
    <div
      ref={mapContainer}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '400px',
      }}
    />
  );
}
