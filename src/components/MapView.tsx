import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { WasteReport, Language, TRANSLATIONS } from '../types';

// Fix for default marker icon in Leaflet
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapViewProps {
  reports: WasteReport[];
  lang: Language;
  onMarkerClick?: (report: WasteReport) => void;
}

export default function MapView({ reports, lang, onMarkerClick }: MapViewProps) {
  const t = TRANSLATIONS[lang];
  const darEsSalaam: [number, number] = [-6.7924, 39.2083];

  return (
    <div className="w-full h-64 rounded-2xl overflow-hidden shadow-inner bg-slate-200 relative z-0">
      <MapContainer 
        center={darEsSalaam} 
        zoom={12} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {reports.filter(r => r.lat && r.lng).map((report) => (
          <Marker 
            key={report.id} 
            position={[report.lat!, report.lng!]}
            eventHandlers={{
              click: () => {
                if (onMarkerClick) onMarkerClick(report);
              },
            }}
          >
            <Popup>
              <div className="p-1">
                <p className="text-xs font-bold">{report.location}</p>
                <p className="text-[10px] text-slate-500">{t.types[report.wasteType]}</p>
                <p className="text-[10px] font-semibold text-emerald-600">{t[report.status]}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
