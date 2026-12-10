import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { ParkingFacility } from '../../types';

interface ParkingMapProps {
  facilities: ParkingFacility[];
  selectedFacilityId?: string | null;
  onSelectFacility?: (facilityId: string) => void;
  onOpenFacility?: (facilityId: string) => void;
  heightClass?: string;
  zoom?: number;
}

export function ParkingMap({
  facilities,
  selectedFacilityId,
  onSelectFacility,
  onOpenFacility,
  heightClass = 'h-[480px]',
  zoom = 12,
}: ParkingMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      facilities.length > 0 ? facilities[0].coordinates : [27.7007, 85.324];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (facilities.length === 0) return;

    const bounds: [number, number][] = [];

    facilities.forEach((fac) => {
      const isSelected = fac.id === selectedFacilityId;
      bounds.push(fac.coordinates);

      const icon = L.divIcon({
        className: 'smartpark-pin',
        html: `<div style="
          display:inline-flex;
          align-items:center;
          gap:4px;
          padding:5px 10px;
          border-radius:8px;
          font-family:'JetBrains Mono', monospace;
          font-size:11px;
          font-weight:600;
          white-space:nowrap;
          box-shadow:0 6px 16px rgba(15,23,42,0.22);
          border:1.5px solid ${isSelected ? '#FFFFFF' : '#1E40AF'};
          background:${isSelected ? '#0F172A' : '#2563EB'};
          color:#FFFFFF;
          transform:${isSelected ? 'scale(1.08)' : 'scale(1)'};
        ">NPR ${fac.pricePerHour}</div>`,
        iconSize: [84, 28],
        iconAnchor: [42, 14],
      });

      const marker = L.marker(fac.coordinates, { icon }).addTo(layerGroup);

      const popupContainer = document.createElement('div');
      popupContainer.style.minWidth = '210px';
      popupContainer.innerHTML = `
        <div style="font-family:'DM Sans',sans-serif;">
          <div style="font-weight:700;font-size:13px;margin-bottom:2px;">${fac.name}</div>
          <div style="font-size:11px;opacity:0.75;margin-bottom:6px;">${fac.city} · ${fac.availableSlots} bays open</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:600;">NPR ${fac.pricePerHour}/hr</span>
            <button data-fac-id="${fac.id}" style="background:#2563EB;color:#fff;border:none;border-radius:6px;padding:5px 10px;font-size:11px;font-weight:600;cursor:pointer;">
              View Details
            </button>
          </div>
        </div>
      `;

      const btn = popupContainer.querySelector('button');
      if (btn && onOpenFacility) {
        btn.addEventListener('click', () => {
          onOpenFacility(fac.id);
        });
      }

      marker.bindPopup(popupContainer);
      marker.on('click', () => {
        if (onSelectFacility) onSelectFacility(fac.id);
      });

      if (isSelected) {
        marker.openPopup();
      }
    });

    if (facilities.length === 1) {
      map.setView(facilities[0].coordinates, Math.max(zoom, 15));
    } else if (!selectedFacilityId) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else {
      const target = facilities.find((f) => f.id === selectedFacilityId);
      if (target) {
        map.panTo(target.coordinates, { animate: true });
      }
    }
  }, [facilities, selectedFacilityId, onSelectFacility, onOpenFacility, zoom]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900`}
    >
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
