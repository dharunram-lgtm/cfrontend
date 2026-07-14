import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function MapSelector({ 
  mode = 'display', // 'interactive' or 'display'
  location = { lat: 12.9716, lng: 77.5946 }, // Default center (e.g. Bangalore, India)
  onLocationChange = null,
  complaints = []
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const markersGroupRef = useRef(null);

  // SVG Marker Icon styling
  const customIconHtml = `
    <div class="flex items-center justify-center w-8 h-8 rounded-full bg-accent border-2 border-white shadow-lg animate-bounce">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-4 h-4 text-white">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
      </svg>
    </div>
  `;

  const pinIcon = L.divIcon({
    html: customIconHtml,
    className: 'custom-leaflet-pin',
    iconSize: [32, 32],
    iconAnchor: [16, 32]
  });

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Map if not already initialized
    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center: [location.lat, location.lng],
        zoom: 13,
        zoomControl: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapRef.current);

      markersGroupRef.current = L.layerGroup().addTo(mapRef.current);
    } else {
      mapRef.current.setView([location.lat, location.lng]);
    }

    const map = mapRef.current;
    const markersGroup = markersGroupRef.current;

    // Clear existing markers
    markersGroup.clearLayers();

    if (mode === 'interactive') {
      // Create single draggable/clickable marker
      markerRef.current = L.marker([location.lat, location.lng], {
        icon: pinIcon,
        draggable: true
      }).addTo(markersGroup);

      // Event: Marker dragged
      markerRef.current.on('dragend', () => {
        const position = markerRef.current.getLatLng();
        if (onLocationChange) {
          onLocationChange({ lat: position.lat, lng: position.lng });
        }
      });

      // Event: Map clicked (repositions marker)
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        markerRef.current.setLatLng([lat, lng]);
        if (onLocationChange) {
          onLocationChange({ lat, lng });
        }
      });
    } else if (mode === 'display' && complaints.length > 0) {
      // Add markers for all complaints
      complaints.forEach((comp) => {
        if (!comp.location || comp.location.lat === undefined) return;
        
        const compIconHtml = `
          <div class="flex items-center justify-center w-7 h-7 rounded-full bg-blue-500 border-2 border-white shadow-md">
            <span class="text-[9px] font-bold text-white">${comp.category.substring(0,2).toUpperCase()}</span>
          </div>
        `;
        
        const customCompIcon = L.divIcon({
          html: compIconHtml,
          className: 'custom-leaflet-comp-pin',
          iconSize: [28, 28],
          iconAnchor: [14, 28]
        });

        const statusColor = comp.status === 'Resolved' || comp.status === 'Closed' ? 'text-green-500' : 'text-yellow-500';

        const popupContent = `
          <div class="text-slate-900 p-1">
            <h4 class="font-bold text-sm">${comp.title}</h4>
            <p class="text-xs mt-1 text-slate-600">${comp.category} | <span class="${statusColor} font-semibold">${comp.status}</span></p>
            <p class="text-[11px] mt-1 text-slate-500 max-w-[150px] truncate">${comp.description}</p>
          </div>
        `;

        L.marker([comp.location.lat, comp.location.lng], { icon: customCompIcon })
          .addTo(markersGroup)
          .bindPopup(popupContent);
      });

      // Fit map to markers if there are multiple
      if (complaints.length > 1) {
        const points = complaints.map(c => [c.location.lat, c.location.lng]);
        map.fitBounds(points);
      }
    } else if (mode === 'display' && location) {
      // Single static marker
      L.marker([location.lat, location.lng], { icon: pinIcon }).addTo(markersGroup);
      map.setView([location.lat, location.lng], 15);
    }

    // Clean up
    return () => {
      // We keep the map instance but we remove map click events
      if (mapRef.current) {
        mapRef.current.off('click');
      }
    };
  }, [mode, location.lat, location.lng, complaints]);

  // Clean up completely on unmount
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full rounded-lg shadow-inner z-10" />
      {mode === 'interactive' && (
        <div className="absolute bottom-2 left-2 bg-slate-900/90 backdrop-blur border border-white/10 text-[11px] px-2 py-1 rounded text-white z-20 pointer-events-none">
          Click map or drag the pin to adjust location
        </div>
      )}
    </div>
  );
}
