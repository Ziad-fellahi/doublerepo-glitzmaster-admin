"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapComponentProps {
  latitude: number;
  longitude: number;
}

export default function MapComponent({ latitude, longitude }: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || !latitude || !longitude) return;

    // Initialiser la carte une seule fois
    if (!mapInstanceRef.current && mapRef.current) {
      mapInstanceRef.current = L.map(mapRef.current, {
        zoomControl: true,
        dragging: true,
        touchZoom: true,
      }).setView([latitude, longitude], 16);

      // Ajouter les tiles OpenStreetMap avec un style plus moderne
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
        maxZoom: 19,
        opacity: 0.95,
      }).addTo(mapInstanceRef.current);

      setIsMapReady(true);
    }

    // Mettre à jour la vue et le marqueur
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([latitude, longitude], 16);

      // Supprimer l'ancien marqueur s'il existe
      if (markerRef.current) {
        markerRef.current.remove();
      }

      // Ajouter le nouveau marqueur avec une icône personnalisée
      const customIcon = L.icon({
        iconUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
        iconSize: [25, 41],
        shadowSize: [41, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowAnchor: [13, 41],
      });

      markerRef.current = L.marker([latitude, longitude], {
        icon: customIcon,
        title: "Localisation de l'école",
      })
        .addTo(mapInstanceRef.current)
        .bindPopup(`<div class="font-semibold text-slate-900">École • Localisation</div>`, {
          offset: [0, -25],
        });

      // Ajouter un cercle autour du marqueur pour indiquer la zone
      L.circle([latitude, longitude], {
        radius: 300,
        color: "#4f46e5",
        weight: 2,
        opacity: 0.3,
        fill: true,
        fillColor: "#4f46e5",
        fillOpacity: 0.1,
      }).addTo(mapInstanceRef.current);
    }

    return () => {
      // Nettoyage au démontage
      if (markerRef.current && mapInstanceRef.current) {
        markerRef.current.remove();
      }
    };
  }, [latitude, longitude]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-xl border border-slate-200 shadow-sm"
      style={{ minHeight: "400px" }}
    />
  );
}
