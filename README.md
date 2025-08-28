# Gun Violence Tracker

A full-stack web application for tracking school-adjacent shootings within 500 yards of K-12 schools using data from The Trace Data Hub.

## Features

- **Interactive filtering**: Select state and date range
- **KPI dashboard**: Total incidents, killed, and injured counts
- **Interactive map**: Leaflet map with clustering and tooltips
- **Sortable table**: Filterable, sortable results with CSV export
- **Data definitions**: Modal explaining data source and methodology
- **Responsive design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- Node.js 20 + Express (TypeScript)
- SQLite with better-sqlite3
- CSV parsing and data normalization
- RESTful API with pagination

### Frontend
- React + Vite + TypeScript
- Tailwind CSS for styling
- Leaflet maps with clustering
- URL-based filter state management

### Development Tools
- ESLint + Prettier
- Vitest (backend) + React Testing Library (frontend)
- Docker + Docker Compose

## Quick Start

### Prerequisites
- Node.js 20 or higher
- npm

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gun-violence-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Place the CSV data**
   ```bash
   mkdir -p data
   # Move your school_adjacent_shootings.csv file to data/school_adjacent_shootings.csv
   ```

4. **Ingest the data**
   ```bash
   npm run ingest
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```

6. **Open the application**
   Navigate to http://localhost:5173

## Data Requirements

The CSV file should be placed at `data/school_adjacent_shootings.csv` and can contain various column formats. The ingestion script normalizes:

- **Coordinates**: `lat`/`latitude`, `lon`/`lng`/`longitude`
- **Casualties**: `killed`/`fatalities`/`deaths`, `injured`/`wounded`
- **Location**: `state`, `city`, `county`
- **Other**: `date`, `source`, `notes`/`description`

## API Endpoints

- `GET /api/states` - Get all states with incident counts
- `GET /api/incidents?state=CA&start=2020-01-01&end=2023-12-31&limit=100&offset=0` - Get filtered incidents
- `GET /api/summary?state=CA&start=2020-01-01&end=2023-12-31` - Get summary statistics
- `GET /health` - Health check endpoint

## Development

### Available Scripts

```bash
# Development
npm run dev              # Start both client and server in development mode
npm run dev:server       # Start only the server
npm run dev:client       # Start only the client

# Building
npm run build           # Build both client and server
npm run build:server    # Build only the server
npm run build:client    # Build only the client

# Data ingestion
npm run ingest          # Process CSV and populate database

# Testing
npm test                # Run all tests
npm run test:server     # Run server tests
npm run test:client     # Run client tests

# Linting
npm run lint            # Lint all code
npm run lint:server     # Lint server code
npm run lint:client     # Lint client code
```

### Project Structure

```
├── server/                 # Backend API
│   ├── src/
│   │   ├── db/            # Database layer
│   │   ├── routes/        # API routes
│   │   ├── scripts/       # Data ingestion
│   │   └── types/         # TypeScript types
│   └── data/              # SQLite database
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   └── dist/              # Built client files
└── data/                   # CSV data files
```

## Docker Deployment

### Using Docker Compose (Recommended)

1. **Build and start the container**
   ```bash
   docker-compose up --build
   ```

2. **Access the application**
   Navigate to http://localhost:3001

### Using Docker directly

```bash
# Build the image
docker build -t gun-violence-tracker .

# Run the container
docker run -p 3001:3001 -v $(pwd)/data:/app/data gun-violence-tracker
```

## Data Processing

The ingestion script (`server/src/scripts/ingest.ts`) handles:

- **Header normalization**: Maps various column names to standard fields
- **Data type coercion**: Converts strings to numbers and dates
- **State normalization**: Converts full state names to USPS 2-letter codes
- **ID generation**: Creates unique IDs if not provided
- **Error handling**: Skips invalid rows and reports statistics

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Run linting and tests
6. Submit a pull request

## License

This project is licensed under the MIT License.

## Data Attribution

Data sourced from The Trace Data Hub. This tracker displays school-adjacent shootings within 500 yards of K-12 schools (2015–present). Incident counts depend on this specific definition.

**Disclaimer**: This data is provided for informational purposes only. While efforts are made to ensure accuracy, users should verify information independently for critical applications. 