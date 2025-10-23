import { useEffect, useState } from 'react';

const GOOGLE_MAPS_API_KEY = 'AIzaSyBMqJvG9YSKvVmTr5k3r5h5i4g6n7s8t9u';

export const useGoogleMaps = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (window.google) {
      setIsLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,geometry`;
    script.async = true;
    script.defer = true;
    script.onload = () => setIsLoaded(true);
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return isLoaded;
};

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export const calculateDistance = (
  origin: Location,
  destination: Location
): Promise<number> => {
  return new Promise((resolve, reject) => {
    if (!window.google) {
      reject(new Error('Google Maps not loaded'));
      return;
    }

    const service = new google.maps.DistanceMatrixService();

    service.getDistanceMatrix(
      {
        origins: [new google.maps.LatLng(origin.lat, origin.lng)],
        destinations: [new google.maps.LatLng(destination.lat, destination.lng)],
        travelMode: google.maps.TravelMode.DRIVING,
        unitSystem: google.maps.UnitSystem.METRIC,
      },
      (response, status) => {
        if (status === 'OK' && response) {
          const distance = response.rows[0].elements[0].distance;
          resolve(distance.value / 1000);
        } else {
          reject(new Error('Failed to calculate distance'));
        }
      }
    );
  });
};

export const calculatePrice = (distanceKm: number): number => {
  return 10000 + (distanceKm * 2500);
};
