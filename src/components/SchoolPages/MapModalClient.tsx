"use client";
import { useEffect, useState } from "react";
import { X, Loader2, MapPin, Copy, Check } from "lucide-react";
import dynamic from "next/dynamic";

const MapComponent = dynamic(() => import("./MapComponent"), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
        <p className="text-slate-600 font-medium">Chargement de la carte...</p>
      </div>
    </div>
  )
});

interface MapModalClientProps {
  isOpen: boolean;
  onClose: () => void;
  schoolName: string;
  latitude: number;
  longitude: number;
  address: string;
}

export default function MapModalClient({
  isOpen,
  onClose,
  schoolName,
  latitude,
  longitude,
  address,
}: MapModalClientProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleCopyCoordinates = () => {
    const coords = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    navigator.clipboard.writeText(coords);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  if (!isOpen || !isMounted) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-8 py-6 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="text-white" size={20} />
              <h2 className="text-2xl font-bold text-white">{schoolName}</h2>
            </div>
            <p className="text-indigo-100">{address}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-indigo-800 rounded-lg p-2 transition-colors flex-shrink-0"
          >
            <X size={24} />
          </button>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative overflow-hidden bg-slate-100">
          <MapComponent latitude={latitude} longitude={longitude} />
        </div>

        {/* Coordinates Info */}
        <div className="bg-slate-50 border-t border-slate-200 px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-600 mb-2">Coordonnées GPS</p>
              <div className="font-mono text-lg font-semibold text-slate-900">
                {latitude.toFixed(6)}, {longitude.toFixed(6)}
              </div>
            </div>
            <button
              onClick={handleCopyCoordinates}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                copiedCoords
                  ? "bg-green-100 text-green-700"
                  : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
              }`}
            >
              {copiedCoords ? (
                <>
                  <Check size={18} />
                  Copié !
                </>
              ) : (
                <>
                  <Copy size={18} />
                  Copier
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
