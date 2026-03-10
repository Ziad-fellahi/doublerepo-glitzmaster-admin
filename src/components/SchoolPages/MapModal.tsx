"use client";

import { useEffect, useRef } from "react";
import { MapPin, X } from "lucide-react";
import dynamic from "next/dynamic";

const L = typeof window !== "undefined" ? require("leaflet") : null;

interface MapModalProps {
  isOpen: boolean;
  isLoading: boolean;
  schoolName: string;
  address: string;
  coordinates: { lat: number; lng: number } | null;
  onClose: () => void;
}

export default function MapModal({
  isOpen,
  isLoading,
  schoolName,
  address,
  coordinates,
  onClose,
}: MapModalProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!isOpen || !coordinates || !mapContainer.current) return;

    // Charger le CSS de Leaflet côté client
    if (typeof window !== "undefined") {
      import("leaflet/dist/leaflet.css");
      const L = require("leaflet");

      // Initialiser la carte
      if (map.current === null) {
        map.current = L.map(mapContainer.current).setView(
          [coordinates.lat, coordinates.lng],
          15
        );

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        }).addTo(map.current);

        // Ajouter un marqueur
        L.marker([coordinates.lat, coordinates.lng])
          .addTo(map.current)
          .bindPopup(`<strong>${schoolName}</strong><br/>${address}`)
          .openPopup();
      } else {
        // Mettre à jour la vue
        map.current.setView([coordinates.lat, coordinates.lng], 15);
      }
    }

    return () => {
      // Ne pas détruire la carte, juste la cacher
    };
  }, [isOpen, coordinates, schoolName, address]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <MapPin size={20} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">{schoolName}</h2>
            </div>
            <p className="text-sm text-gray-600 ml-12">{address}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 hover:text-gray-700"
            aria-label="Fermer"
          >
            <X size={24} />
          </button>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative overflow-hidden bg-gray-100">
          {isLoading && (
            <div className="absolute inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center z-10">
              <div className="bg-white rounded-lg px-6 py-4 shadow-lg">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-12 w-12 border-3 border-indigo-200 border-t-indigo-600"></div>
                  <p className="text-gray-600 font-medium">Chargement de la carte...</p>
                </div>
              </div>
            </div>
          )}

          {!isLoading && !coordinates && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="bg-gray-200 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <MapPin size={32} className="text-gray-400" />
                </div>
                <p className="text-lg font-semibold text-gray-900 mb-2">
                  Localisation non disponible
                </p>
                <p className="text-sm text-gray-600">
                  Impossible de localiser cette école. Vérifiez l'adresse.
                </p>
              </div>
            </div>
          )}

          {!isLoading && coordinates && (
            <div
              ref={mapContainer}
              className="w-full h-full"
              style={{ minHeight: "500px" }}
            />
          )}
        </div>

        {/* Footer Info */}
        {!isLoading && coordinates && (
          <div className="border-t border-gray-200 px-6 py-3 bg-gray-50 text-sm text-gray-600">
            <p>
              📍 Coordonnées: <span className="font-mono font-semibold">{coordinates.lat.toFixed(4)}°, {coordinates.lng.toFixed(4)}°</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
