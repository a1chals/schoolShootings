import React, { useMemo, useState, useEffect } from 'react';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { geoCentroid } from 'd3-geo';
import { Incident } from '../types';

// Reliable TopoJSON for USA states
const GEO_URL = 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json';

// Minimal state centers (lon, lat) for programmatic zoom when dropdown changes.
// Covers 50 states + DC. Good enough for centering/zooming.
const STATE_CENTER: Record<string, [number, number]> = {
  AL: [-86.7911, 32.8067], AK: [-152.4044, 61.3707], AZ: [-111.4312, 33.7298], AR: [-92.3731, 34.9697],
  CA: [-119.6816, 36.1162], CO: [-105.3111, 39.0598], CT: [-72.677, 41.767], DE: [-75.5268, 39.1619],
  FL: [-81.5158, 27.6648], GA: [-83.6431, 32.1656], HI: [-155.6659, 19.8987], ID: [-114.742, 44.0682],
  IL: [-89.3985, 40.6331], IN: [-86.126, 40.2672], IA: [-93.0977, 41.878], KS: [-98.4842, 39.0119],
  KY: [-84.2700, 37.8393], LA: [-91.9623, 30.9843], ME: [-69.4455, 45.2538], MD: [-76.6413, 39.0458],
  MA: [-71.3824, 42.4072], MI: [-84.5361, 44.3148], MN: [-94.6859, 46.7296], MS: [-89.3985, 32.3547],
  MO: [-91.8318, 37.9643], MT: [-110.3626, 46.8797], NE: [-99.9018, 41.4925], NV: [-116.4194, 38.8026],
  NH: [-71.5724, 43.1939], NJ: [-74.4057, 40.0583], NM: [-105.8701, 34.5199], NY: [-75.4999, 43.0004],
  NC: [-79.0193, 35.7596], ND: [-101.0020, 47.5515], OH: [-82.9071, 40.4173], OK: [-97.5164, 35.4676],
  OR: [-120.5542, 43.8041], PA: [-77.1945, 41.2033], RI: [-71.4774, 41.5801], SC: [-81.1637, 33.8361],
  SD: [-99.9018, 43.9695], TN: [-86.5804, 35.5175], TX: [-99.9018, 31.9686], UT: [-111.0937, 39.32098],
  VT: [-72.5778, 44.5588], VA: [-78.6569, 37.4316], WA: [-120.7401, 47.7511], WV: [-80.4549, 38.5976],
  WI: [-89.6165, 43.7844], WY: [-107.2903, 43.0759], DC: [-77.0369, 38.9072]
};

const FIPS_TO_ABBR: Record<string, string> = {
  '01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL',
  '13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME',
  '24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH',
  '34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI',
  '45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY'
};

type Props = {
  incidents: Incident[];
  loading: boolean;
  selectedState?: string;
  onSelectState?: (abbr: string) => void;
  onIncidentSelect?: (i: Incident) => void;
};

const UsaMapView: React.FC<Props> = ({ incidents, loading, selectedState, onSelectState, onIncidentSelect }) => {
  const [center, setCenter] = useState<[number, number]>([-96, 38]); // USA center
  const [zoom, setZoom] = useState(1);

  // Zoom when filter changes
  useEffect(() => {
    if (selectedState && STATE_CENTER[selectedState]) {
      setCenter(STATE_CENTER[selectedState]);
      setZoom(4);
    } else {
      setCenter([-96, 38]);
      setZoom(1);
    }
  }, [selectedState]);

  const markers = useMemo(() => incidents.map(i => ({
    key: i.id,
    coords: [i.lon, i.lat] as [number, number],
    size: Math.max(2, Math.min(10, (i.killed + i.injured) * 0.8 + 3)),
    incident: i
  })), [incidents]);

  if (loading) return null;

  return (
    <div className="w-full h-full">
      <ComposableMap projection="geoAlbersUsa" width={980} height={480} style={{ width: '100%', height: '100%' }}>
        <ZoomableGroup center={center} zoom={zoom} minZoom={1} maxZoom={8}>
          <Geographies geography={GEO_URL}>
            {({ geographies }) => (
              <>
                {geographies.map(geo => {
                  const abbr = FIPS_TO_ABBR[String(geo.id)];
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => {
                        // click-to-zoom using centroid
                        const [lng, lat] = geoCentroid(geo);
                        setCenter([lng, lat]);
                        setZoom(4);
                        if (abbr && onSelectState) onSelectState(abbr);
                      }}
                      style={{
                        default: { fill: 'rgba(0,0,0,0.04)', stroke: 'rgba(17,24,39,0.35)', strokeWidth: 0.75, outline: 'none' },
                        hover: { fill: 'rgba(0,0,0,0.08)', stroke: 'rgba(17,24,39,0.55)', strokeWidth: 1, outline: 'none' },
                        pressed: { fill: 'rgba(0,0,0,0.12)', stroke: 'rgba(17,24,39,0.7)', strokeWidth: 1, outline: 'none' }
                      }}
                    />
                  );
                })}
                {markers.map(m => (
                  <Marker key={m.key} coordinates={m.coords} onClick={() => onIncidentSelect?.(m.incident)}>
                    <circle r={m.size} fill="rgba(239,68,68,.9)" stroke="rgba(255,255,255,.8)" strokeWidth={0.6} />
                  </Marker>
                ))}
              </>
            )}
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
};

export default UsaMapView; 