import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { Icon, LatLngBounds } from 'leaflet';
import { useLocation } from '../contexts/LocationContext';
import { useOffline } from '../contexts/OfflineContext';
import { 
  Navigation, 
  AlertTriangle, 
  Users, 
  Shield, 
  Download,
  MapPin
} from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issue
delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.3/images/marker-shadow.png',
});

const MapView = () => {
  const { currentPosition, startTracking, isTracking } = useLocation();
  const { isOnline, cacheRouteData, getCachedRoutes } = useOffline();
  
  const [map, setMap] = useState(null);
  const [patients, setPatients] = useState([]);
  const [safeRoute, setSafeRoute] = useState(null);
  const [riskZones, setRiskZones] = useState([]);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mapStyle, setMapStyle] = useState('streets');
  
  const mapRef = useRef();

  // Map styles
  const mapStyles = {
    streets: `https://api.mapbox.com/styles/v1/mapbox/streets-v11/tiles/{z}/{x}/{y}?access_token=${process.env.REACT_APP_MAPBOX_TOKEN || 'YOUR_MAPBOX_TOKEN'}`,
    satellite: `https://api.mapbox.com/styles/v1/mapbox/satellite-v9/tiles/{z}/{x}/{y}?access_token=${process.env.REACT_APP_MAPBOX_TOKEN || 'YOUR_MAPBOX_TOKEN'}`,
    dark: `https://api.mapbox.com/styles/v1/mapbox/dark-v10/tiles/{z}/{x}/{y}?access_token=${process.env.REACT_APP_MAPBOX_TOKEN || 'YOUR_MAPBOX_TOKEN'}`
  };

  useEffect(() => {
    if (currentPosition && map) {
      map.setView([currentPosition.latitude, currentPosition.longitude], 15);
    }
  }, [currentPosition, map]);

  useEffect(() => {
    loadMapData();
  }, []);

  const loadMapData = async () => {
    try {
      // Load patients nearby
      const patientsResponse = await fetch('/api/patients/nearby').catch(() => null);
      if (patientsResponse?.ok) {
        const patientsData = await patientsResponse.json();
        setPatients(patientsData);
      }

      // Load risk zones
      const riskResponse = await fetch('/api/risk-zones').catch(() => null);
      if (riskResponse?.ok) {
        const riskData = await riskResponse.json();
        setRiskZones(riskData);
      }

      // Load cached routes if offline
      if (!isOnline) {
        const cachedRoutes = await getCachedRoutes();
        if (cachedRoutes.length > 0) {
          console.log('Using cached routes');
        }
      }
    } catch (error) {
      console.error('Failed to load map data:', error);
    }
  };

  const calculateSafeRoute = async (destination) => {
    if (!currentPosition) {
      alert('Location not available. Please enable GPS.');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start: {
            lat: currentPosition.latitude,
            lon: currentPosition.longitude
          },
          end: destination,
          avoid_floods: true,
          vehicle_type: 'motorcycle'
        })
      });

      if (response.ok) {
        const routeData = await response.json();
        setSafeRoute(routeData);
        
        // Cache route for offline use
        await cacheRouteData(routeData);
        
        // Fit map to show route
        if (map && routeData.path?.length > 0) {
          const bounds = new LatLngBounds([
            [currentPosition.latitude, currentPosition.longitude],
            [destination.lat, destination.lon]
          ]);
          map.fitBounds(bounds, { padding: [50, 50] });
        }
      } else {
        alert('Failed to calculate safe route');
      }
    } catch (error) {
      console.error('Route calculation failed:', error);
      alert('Failed to calculate route. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadOfflineMaps = async () => {
    if (!currentPosition) {
      alert('Location not available. Please enable GPS.');
      return;
    }

    try {
      // Download map tiles for current area (simplified)
      const bounds = map.getBounds();
      const zoom = 15;
      
      console.log('Downloading offline maps for bounds:', bounds);
      
      // In a real implementation, this would download and cache map tiles
      alert('Offline maps download started. This may take a few minutes.');
      
    } catch (error) {
      console.error('Failed to download offline maps:', error);
      alert('Failed to download offline maps');
    }
  };

  const handlePatientClick = (patient) => {
    setSelectedDestination({
      lat: patient.latitude,
      lon: patient.longitude,
      name: patient.name
    });
  };

  const handleMapClick = (e) => {
    const { lat, lng } = e.latlng;
    setSelectedDestination({
      lat,
      lon: lng,
      name: 'Selected Location'
    });
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'CRITICAL': return '#dc2626';
      case 'HIGH': return '#f97316';
      case 'MEDIUM': return '#eab308';
      case 'LOW': return '#22c55e';
      default: return '#6b7280';
    }
  };

  const createCustomIcon = (type) => {
    const iconUrls = {
      patient: '🏥',
      current: '📍',
      risk: '⚠️',
      destination: '🎯'
    };

    return new Icon({
      iconUrl: `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><text y="24" font-size="24">${iconUrls[type]}</text></svg>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 p-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <h1 className="text-xl font-semibold text-gray-900">Safe Navigation</h1>
          
          <div className="flex items-center space-x-4">
            {/* Map Style Selector */}
            <select
              value={mapStyle}
              onChange={(e) => setMapStyle(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="streets">Streets</option>
              <option value="satellite">Satellite</option>
              <option value="dark">Dark</option>
            </select>

            {/* Download Maps Button */}
            <button
              onClick={downloadOfflineMaps}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Maps
            </button>

            {/* GPS Status */}
            <button
              onClick={() => startTracking(true)}
              className={`flex items-center px-4 py-2 rounded-md text-sm ${
                isTracking 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <Navigation className="h-4 w-4 mr-2" />
              {isTracking ? 'GPS Active' : 'Start GPS'}
            </button>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative">
        {currentPosition ? (
          <MapContainer
            center={[currentPosition.latitude, currentPosition.longitude]}
            zoom={15}
            style={{ height: '100%', width: '100%' }}
            ref={mapRef}
            whenCreated={setMap}
            onclick={handleMapClick}
          >
            <TileLayer
              url={mapStyles[mapStyle]}
              attribution='&copy; <a href="https://www.mapbox.com/">Mapbox</a>'
            />

            {/* Current Position */}
            <Marker
              position={[currentPosition.latitude, currentPosition.longitude]}
              icon={createCustomIcon('current')}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-medium">Your Location</p>
                  <p>Accuracy: ±{currentPosition.accuracy?.toFixed(0)}m</p>
                </div>
              </Popup>
            </Marker>

            {/* Patients */}
            {patients.map((patient) => (
              <Marker
                key={patient.id}
                position={[patient.latitude, patient.longitude]}
                icon={createCustomIcon('patient')}
                eventHandlers={{
                  click: () => handlePatientClick(patient)
                }}
              >
                <Popup>
                  <div className="text-sm">
                    <p className="font-medium">{patient.name}</p>
                    <p>{patient.address}</p>
                    <p>Priority: {patient.priority}</p>
                    <button
                      onClick={() => calculateSafeRoute({
                        lat: patient.latitude,
                        lon: patient.longitude
                      })}
                      className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-xs"
                    >
                      Navigate Here
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Selected Destination */}
            {selectedDestination && (
              <Marker
                position={[selectedDestination.lat, selectedDestination.lon]}
                icon={createCustomIcon('destination')}
              >
                <Popup>
                  <div className="text-sm">
                    <p className="font-medium">{selectedDestination.name}</p>
                    <button
                      onClick={() => calculateSafeRoute(selectedDestination)}
                      className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-xs"
                      disabled={loading}
                    >
                      {loading ? 'Calculating...' : 'Calculate Route'}
                    </button>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Safe Route */}
            {safeRoute?.path && (
              <Polyline
                positions={safeRoute.path.map(point => [point.lat, point.lon])}
                color="blue"
                weight={4}
                opacity={0.7}
              />
            )}

            {/* Risk Zones */}
            {riskZones.map((zone, index) => (
              <Marker
                key={index}
                position={[zone.center.lat, zone.center.lon]}
                icon={createCustomIcon('risk')}
              >
                <Popup>
                  <div className="text-sm">
                    <p className="font-medium">Risk Zone</p>
                    <p>Level: {zone.risk_level}</p>
                    <p>Score: {zone.risk_score}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <div className="text-center">
              <Navigation className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Waiting for GPS signal...</p>
              <button
                onClick={() => startTracking(true)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md"
              >
                Enable GPS
              </button>
            </div>
          </div>
        )}

        {/* Route Info Panel */}
        {safeRoute && (
          <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm">
            <h3 className="font-medium text-gray-900 mb-2">Route Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Distance:</span>
                <span className="font-medium">{safeRoute.distance_km} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{safeRoute.duration_minutes} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Safety Score:</span>
                <span className="font-medium">{(safeRoute.safety_score * 100).toFixed(1)}%</span>
              </div>
            </div>
            {safeRoute.risk_areas?.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Risk Areas: {safeRoute.risk_areas.length}</p>
                <div className="space-y-1">
                  {safeRoute.risk_areas.slice(0, 3).map((area, index) => (
                    <div key={index} className="flex items-center text-xs">
                      <AlertTriangle 
                        className="h-3 w-3 mr-1" 
                        style={{ color: getRiskColor(area.risk_level) }}
                      />
                      <span>{area.risk_level} risk at position {area.position + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Offline Status */}
        {!isOnline && (
          <div className="absolute top-4 right-4 bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-2 rounded-lg">
            <p className="text-sm font-medium">Offline Mode</p>
            <p className="text-xs">Using cached data</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapView;
