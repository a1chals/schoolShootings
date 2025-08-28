import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse';
import { db } from '../db';
import { Incident, CSVRow } from '../types';

// US State abbreviations mapping
const STATE_ABBREVIATIONS: { [key: string]: string } = {
  'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR', 'california': 'CA',
  'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE', 'florida': 'FL', 'georgia': 'GA',
  'hawaii': 'HI', 'idaho': 'ID', 'illinois': 'IL', 'indiana': 'IN', 'iowa': 'IA',
  'kansas': 'KS', 'kentucky': 'KY', 'louisiana': 'LA', 'maine': 'ME', 'maryland': 'MD',
  'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN', 'mississippi': 'MS', 'missouri': 'MO',
  'montana': 'MT', 'nebraska': 'NE', 'nevada': 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ',
  'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH',
  'oklahoma': 'OK', 'oregon': 'OR', 'pennsylvania': 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
  'south dakota': 'SD', 'tennessee': 'TN', 'texas': 'TX', 'utah': 'UT', 'vermont': 'VT',
  'virginia': 'VA', 'washington': 'WA', 'west virginia': 'WV', 'wisconsin': 'WI', 'wyoming': 'WY',
  'district of columbia': 'DC'
};

function normalizeState(state: string): string {
  if (!state) return '';
  
  const cleaned = state.trim().toLowerCase();
  
  // If it's already a 2-letter code
  if (cleaned.length === 2) {
    return cleaned.toUpperCase();
  }
  
  // Look up full state name
  return STATE_ABBREVIATIONS[cleaned] || state.toUpperCase().substring(0, 2);
}

function normalizeLatLon(row: CSVRow): { lat: number; lon: number } {
  // This dataset doesn't have lat/lon coordinates
  // Generate approximate coordinates based on state/city for demonstration
  const state = row.state_gva || row.state || '';
  const city = row.city_or_county || row.city || '';
  
  // Basic state center coordinates for demonstration
  const stateCoords: { [key: string]: { lat: number; lon: number } } = {
    'Alaska': { lat: 64.0685, lon: -152.2782 },
    'Alabama': { lat: 32.3617, lon: -86.2792 },
    'Arkansas': { lat: 34.7519, lon: -92.1313 },
    'Arizona': { lat: 33.7712, lon: -111.3877 },
    'California': { lat: 36.1162, lon: -119.6816 },
    'Colorado': { lat: 39.0598, lon: -105.3111 },
    'Connecticut': { lat: 41.5978, lon: -72.7554 },
    'Delaware': { lat: 39.3185, lon: -75.5071 },
    'Florida': { lat: 27.7663, lon: -81.6868 },
    'Georgia': { lat: 33.0406, lon: -83.6431 },
    'Hawaii': { lat: 21.0943, lon: -157.4983 },
    'Iowa': { lat: 42.0115, lon: -93.2105 },
    'Idaho': { lat: 44.2405, lon: -114.4788 },
    'Illinois': { lat: 40.3495, lon: -88.9861 },
    'Indiana': { lat: 39.8494, lon: -86.2583 },
    'Kansas': { lat: 38.5266, lon: -96.7265 },
    'Kentucky': { lat: 37.6681, lon: -84.6701 },
    'Louisiana': { lat: 31.1695, lon: -91.8678 },
    'Massachusetts': { lat: 42.2081, lon: -71.0275 },
    'Maryland': { lat: 39.0639, lon: -76.8021 },
    'Maine': { lat: 44.6939, lon: -69.3819 },
    'Michigan': { lat: 43.3266, lon: -84.5361 },
    'Minnesota': { lat: 45.6945, lon: -93.9002 },
    'Missouri': { lat: 38.4561, lon: -92.2884 },
    'Mississippi': { lat: 32.7416, lon: -89.6787 },
    'Montana': { lat: 47.0527, lon: -110.2148 },
    'North Carolina': { lat: 35.6301, lon: -79.8064 },
    'North Dakota': { lat: 47.5289, lon: -99.7840 },
    'Nebraska': { lat: 41.1254, lon: -98.2681 },
    'New Hampshire': { lat: 43.4525, lon: -71.5639 },
    'New Jersey': { lat: 40.2989, lon: -74.5210 },
    'New Mexico': { lat: 34.8405, lon: -106.2485 },
    'Nevada': { lat: 38.3135, lon: -117.0554 },
    'New York': { lat: 42.1657, lon: -74.9481 },
    'Ohio': { lat: 40.3888, lon: -82.7649 },
    'Oklahoma': { lat: 35.5653, lon: -96.9289 },
    'Oregon': { lat: 44.9778, lon: -120.7375 },
    'Pennsylvania': { lat: 40.5908, lon: -77.2098 },
    'Rhode Island': { lat: 41.6809, lon: -71.5118 },
    'South Carolina': { lat: 33.8191, lon: -80.9066 },
    'South Dakota': { lat: 44.2998, lon: -99.4388 },
    'Tennessee': { lat: 35.7449, lon: -86.7489 },
    'Texas': { lat: 31.0545, lon: -97.5635 },
    'Utah': { lat: 40.1135, lon: -111.8535 },
    'Vermont': { lat: 44.0459, lon: -72.7107 },
    'Virginia': { lat: 37.7693, lon: -78.2057 },
    'Washington': { lat: 47.4009, lon: -121.4905 },
    'West Virginia': { lat: 38.4680, lon: -80.9696 },
    'Wisconsin': { lat: 44.2619, lon: -89.6165 },
    'Wyoming': { lat: 42.7475, lon: -107.2085 }
  };
  
  const coords = stateCoords[state] || { lat: 39.8283, lon: -98.5795 }; // Default to center of US
  
  // Add small random offset to spread points within state
  const lat = coords.lat + (Math.random() - 0.5) * 2; // +/- 1 degree
  const lon = coords.lon + (Math.random() - 0.5) * 2; // +/- 1 degree
  
  return { lat, lon };
}

function normalizeKilledInjured(row: CSVRow): { killed: number; injured: number } {
  const killedKeys = ['killed', 'fatalities', 'deaths', 'Killed', 'Fatalities', 'Deaths'];
  const injuredKeys = ['injured', 'wounded', 'Injured', 'Wounded'];
  
  let killed = 0;
  let injured = 0;
  
  for (const key of killedKeys) {
    if (row[key] && !isNaN(parseInt(row[key]))) {
      killed = parseInt(row[key]);
      break;
    }
  }
  
  for (const key of injuredKeys) {
    if (row[key] && !isNaN(parseInt(row[key]))) {
      injured = parseInt(row[key]);
      break;
    }
  }
  
  return { killed, injured };
}

function generateId(row: CSVRow, index: number): string {
  // If there's an existing ID column, use it
  if (row.incident_id && row.incident_id.trim()) {
    return row.incident_id.trim();
  }
  
  // Generate ID from date, state, city, and index
  const date = row.incident_date || row.date_fixed || '';
  const state = row.state_gva || '';
  const city = row.city_or_county || '';
  
  const cleanDate = date.replace(/[^\d-]/g, '');
  const cleanState = state.replace(/[^\w]/g, '');
  const cleanCity = city.replace(/[^\w]/g, '');
  
  return `${cleanDate}-${cleanState}-${cleanCity}-${index}`.toLowerCase();
}

function normalizeDate(dateStr: string): string {
  if (!dateStr) return '';
  
  // Try to parse various date formats and convert to YYYY-MM-DD
  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date.toISOString().split('T')[0];
  }
  
  return dateStr;
}

function processCSVRow(row: CSVRow, index: number): Incident | null {
  try {
    const { lat, lon } = normalizeLatLon(row);
    const { killed, injured } = normalizeKilledInjured(row);
    
    const incident: Incident = {
      id: generateId(row, index),
      date: normalizeDate(row.incident_date || row.date_fixed || row.date || ''),
      state: normalizeState(row.state_gva || row.state || ''),
      city: (row.city_or_county || row.city || '').trim(),
      county: (row.nmcnty || row.county || '').trim(),
      lat,
      lon,
      killed,
      injured,
      source: (row.sources || row.source || '').trim(),
      notes: (row.address || row.notes || '').trim(),
      characteristics: (row.incident_characteristics || '').trim(),
      school_name: (row.name || '').trim()
    };
    
    return incident;
  } catch (error) {
    console.error(`Error processing row ${index}:`, error);
    return null;
  }
}

async function ingestCSV(): Promise<void> {
  const csvPath = path.join(process.cwd(), '..', 'data', 'school_adjacent_shootings.csv');
  
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found at: ${csvPath}`);
    console.error('Please place the CSV file at data/school_adjacent_shootings.csv');
    process.exit(1);
  }
  
  console.log(`Reading CSV from: ${csvPath}`);
  
  const incidents: Incident[] = [];
  let processedCount = 0;
  let skippedCount = 0;
  
  return new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(parse({ 
        columns: true, 
        skip_empty_lines: true,
        trim: true
      }))
      .on('data', (row: CSVRow) => {
        processedCount++;
        const incident = processCSVRow(row, processedCount);
        
        if (incident) {
          incidents.push(incident);
        } else {
          skippedCount++;
        }
        
        if (processedCount % 1000 === 0) {
          console.log(`Processed ${processedCount} rows...`);
        }
      })
      .on('end', () => {
        console.log(`\nCSV processing complete:`);
        console.log(`- Total rows processed: ${processedCount}`);
        console.log(`- Valid incidents: ${incidents.length}`);
        console.log(`- Skipped rows: ${skippedCount}`);
        
        if (incidents.length === 0) {
          console.error('No valid incidents found in CSV');
          reject(new Error('No valid incidents found'));
          return;
        }
        
        console.log('\nClearing existing data...');
        db.clearAll();
        
        console.log('Inserting incidents into database...');
        db.insertIncidents(incidents);
        
        console.log(`\nSuccessfully ingested ${incidents.length} incidents!`);
        
        // Show some sample data
        const states = db.getStates();
        console.log('\nStates with incidents:');
        states.slice(0, 10).forEach(state => {
          console.log(`  ${state.state}: ${state.count} incidents`);
        });
        
        resolve();
      })
      .on('error', (error) => {
        console.error('Error reading CSV:', error);
        reject(error);
      });
  });
}

// Run the ingest if this script is executed directly
if (require.main === module) {
  ingestCSV()
    .then(() => {
      console.log('Ingest completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Ingest failed:', error);
      process.exit(1);
    });
} 