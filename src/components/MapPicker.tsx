import { useEffect, useRef, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import type { Location } from '../hooks/useGoogleMaps';

interface MapPickerProps {
  onLocationSelect: (location: Location) => void;
  label: string;
  placeholder: string;
  initialLocation?: Location;
}

export const MapPicker = ({ onLocationSelect, label, placeholder, initialLocation }: MapPickerProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [marker, setMarker] = useState<google.maps.Marker | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(initialLocation || null);

  useEffect(() => {
    if (!mapRef.current || !window.google) return;

    const defaultCenter = { lat: -6.2088, lng: 106.8456 };

    const mapInstance = new google.maps.Map(mapRef.current, {
      center: initialLocation || defaultCenter,
      zoom: 13,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    setMap(mapInstance);

    const markerInstance = new google.maps.Marker({
      map: mapInstance,
      draggable: true,
      position: initialLocation || defaultCenter,
    });

    setMarker(markerInstance);

    const geocoder = new google.maps.Geocoder();

    markerInstance.addListener('dragend', () => {
      const position = markerInstance.getPosition();
      if (position) {
        geocoder.geocode({ location: position }, (results, status) => {
          if (status === 'OK' && results?.[0]) {
            const location: Location = {
              lat: position.lat(),
              lng: position.lng(),
              address: results[0].formatted_address,
            };
            setSelectedLocation(location);
            onLocationSelect(location);
          }
        });
      }
    });

    mapInstance.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (e.latLng) {
        markerInstance.setPosition(e.latLng);
        geocoder.geocode({ location: e.latLng }, (results, status) => {
          if (status === 'OK' && results?.[0]) {
            const location: Location = {
              lat: e.latLng!.lat(),
              lng: e.latLng!.lng(),
              address: results[0].formatted_address,
            };
            setSelectedLocation(location);
            onLocationSelect(location);
          }
        });
      }
    });

    if (searchInputRef.current) {
      const searchBox = new google.maps.places.SearchBox(searchInputRef.current);

      mapInstance.addListener('bounds_changed', () => {
        searchBox.setBounds(mapInstance.getBounds() as google.maps.LatLngBounds);
      });

      searchBox.addListener('places_changed', () => {
        const places = searchBox.getPlaces();
        if (!places || places.length === 0) return;

        const place = places[0];
        if (!place.geometry?.location) return;

        const location: Location = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
          address: place.formatted_address || place.name || '',
        };

        markerInstance.setPosition(place.geometry.location);
        mapInstance.setCenter(place.geometry.location);
        mapInstance.setZoom(15);

        setSelectedLocation(location);
        onLocationSelect(location);
      });
    }

    return () => {
      if (markerInstance) markerInstance.setMap(null);
    };
  }, []);

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-700">
        {label}
      </label>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          ref={searchInputRef}
          type="text"
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
        />
      </div>

      <div
        ref={mapRef}
        className="w-full h-64 rounded-xl overflow-hidden shadow-lg border-2 border-gray-200"
      />

      {selectedLocation && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-3 flex items-start gap-2">
          <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-gray-700">
            {selectedLocation.address}
          </div>
        </div>
      )}
    </div>
  );
};
