// Geolocation utility functions

export interface LocationCoordinates {
    latitude: number;
    longitude: number;
}

export interface DetectedLocation {
    city: string;
    area?: string;
    state?: string;
    country?: string;
}

/**
 * Get user's current location using browser Geolocation API
 */
export const getCurrentLocation = (): Promise<LocationCoordinates> => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });
            },
            (error) => {
                let errorMessage = 'Unable to retrieve your location';

                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Location permission denied. Please enable location access.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Location request timed out.';
                        break;
                }

                reject(new Error(errorMessage));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    });
};

/**
 * Reverse geocode coordinates to get location details using OpenStreetMap Nominatim API
 */
export const reverseGeocode = async (
    coords: LocationCoordinates
): Promise<DetectedLocation> => {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}&zoom=18&addressdetails=1`,
            {
                headers: {
                    'Accept-Language': 'en',
                },
            }
        );

        if (!response.ok) {
            throw new Error('Failed to fetch location details');
        }

        const data = await response.json();
        const address = data.address || {};

        return {
            city: address.city || address.town || address.village || address.state_district || '',
            area: address.suburb || address.neighbourhood || address.locality || '',
            state: address.state || '',
            country: address.country || '',
        };
    } catch (error) {
        console.error('Reverse geocoding error:', error);
        throw new Error('Failed to determine location from coordinates');
    }
};

/**
 * Find best matching city from available cities
 */
export const findMatchingCity = (
    detectedCity: string,
    availableCities: { id: string; name: string }[]
): { id: string; name: string } | null => {
    if (!detectedCity) return null;

    const normalizedDetected = detectedCity.toLowerCase().trim();

    // Exact match
    const exactMatch = availableCities.find(
        (city) => city.name.toLowerCase() === normalizedDetected
    );
    if (exactMatch) return exactMatch;

    // Partial match
    const partialMatch = availableCities.find((city) =>
        city.name.toLowerCase().includes(normalizedDetected) ||
        normalizedDetected.includes(city.name.toLowerCase())
    );
    if (partialMatch) return partialMatch;

    return null;
};

/**
 * Find best matching area from available areas
 */
export const findMatchingArea = (
    detectedArea: string,
    availableAreas: { id: string; name: string }[]
): { id: string; name: string } | null => {
    if (!detectedArea) return null;

    const normalizedDetected = detectedArea.toLowerCase().trim();

    // Exact match
    const exactMatch = availableAreas.find(
        (area) => area.name.toLowerCase() === normalizedDetected
    );
    if (exactMatch) return exactMatch;

    // Partial match
    const partialMatch = availableAreas.find((area) =>
        area.name.toLowerCase().includes(normalizedDetected) ||
        normalizedDetected.includes(area.name.toLowerCase())
    );
    if (partialMatch) return partialMatch;

    return null;
};

/**
 * Complete auto-detect location flow
 */
export const autoDetectLocation = async (
    availableCities: { id: string; name: string }[],
    getAreasForCity: (cityId: string) => Promise<{ id: string; name: string }[]>
): Promise<{
    cityId: string;
    cityName: string;
    areaId?: string;
    areaName?: string;
    detectedLocation: DetectedLocation;
}> => {
    // Get current coordinates
    const coords = await getCurrentLocation();

    // Reverse geocode to get location details
    const location = await reverseGeocode(coords);

    // Find matching city
    const matchedCity = findMatchingCity(location.city, availableCities);

    if (!matchedCity) {
        throw new Error(
            `We don't service ${location.city || 'your area'} yet. Available cities: ${availableCities.map(c => c.name).join(', ')}`
        );
    }

    // Get areas for the matched city
    const areas = await getAreasForCity(matchedCity.id);

    // Find matching area
    const matchedArea = location.area
        ? findMatchingArea(location.area, areas)
        : null;

    return {
        cityId: matchedCity.id,
        cityName: matchedCity.name,
        areaId: matchedArea?.id,
        areaName: matchedArea?.name,
        detectedLocation: location,
    };
};
