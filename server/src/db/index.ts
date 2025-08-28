import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import { Incident, IncidentSummary, StateCount } from '../types';

const DB_DIR = path.join(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DB_DIR, 'incidents.db');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

export class DatabaseService {
  private db: Database.Database;

  constructor() {
    this.db = new Database(DB_PATH);
    this.initSchema();
  }

  private initSchema(): void {
    // Create incidents table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS incidents (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        state TEXT NOT NULL,
        city TEXT NOT NULL,
        county TEXT NOT NULL,
        lat REAL NOT NULL,
        lon REAL NOT NULL,
        killed INTEGER NOT NULL DEFAULT 0,
        injured INTEGER NOT NULL DEFAULT 0,
        source TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        characteristics TEXT NOT NULL DEFAULT '',
        school_name TEXT NOT NULL DEFAULT ''
      )
    `);

    // Add new columns to existing table if they don't exist
    try {
      this.db.exec(`ALTER TABLE incidents ADD COLUMN characteristics TEXT NOT NULL DEFAULT ''`);
    } catch (e) {
      // Column already exists
    }
    
    try {
      this.db.exec(`ALTER TABLE incidents ADD COLUMN school_name TEXT NOT NULL DEFAULT ''`);
    } catch (e) {
      // Column already exists
    }

    // Create indexes for performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_state_date ON incidents (state, date);
      CREATE INDEX IF NOT EXISTS idx_date ON incidents (date);
    `);
  }

  insertIncident(incident: Incident): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO incidents 
      (id, date, state, city, county, lat, lon, killed, injured, source, notes, characteristics, school_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      incident.id,
      incident.date,
      incident.state,
      incident.city,
      incident.county,
      incident.lat,
      incident.lon,
      incident.killed,
      incident.injured,
      incident.source,
      incident.notes,
      incident.characteristics || '',
      incident.school_name || ''
    );
  }

  insertIncidents(incidents: Incident[]): void {
    const transaction = this.db.transaction((incidents: Incident[]) => {
      for (const incident of incidents) {
        this.insertIncident(incident);
      }
    });

    transaction(incidents);
  }

  getIncidents(
    state?: string,
    startDate?: string,
    endDate?: string,
    schoolOnly?: boolean,
    limit = 100,
    offset = 0
  ): { incidents: Incident[]; total: number } {
    let query = 'SELECT * FROM incidents WHERE 1=1';
    const params: any[] = [];

    if (state) {
      query += ' AND state = ?';
      params.push(state);
    }

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    if (schoolOnly) {
      query += ' AND (characteristics LIKE ? OR characteristics LIKE ? OR characteristics LIKE ?)';
      params.push('%School%', '%school%', '%student%');
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as count');
    const countResult = this.db.prepare(countQuery).get(...params) as { count: number };
    const total = countResult.count;

    // Get paginated results
    query += ' ORDER BY date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const incidents = this.db.prepare(query).all(...params) as Incident[];

    return { incidents, total };
  }

  getSummary(
    state?: string,
    startDate?: string,
    endDate?: string,
    schoolOnly?: boolean
  ): IncidentSummary {
    let query = `
      SELECT 
        COUNT(*) as total_incidents,
        SUM(killed) as total_killed,
        SUM(injured) as total_injured
      FROM incidents 
      WHERE 1=1
    `;
    const params: any[] = [];

    if (state) {
      query += ' AND state = ?';
      params.push(state);
    }

    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    if (schoolOnly) {
      query += ' AND (characteristics LIKE ? OR characteristics LIKE ? OR characteristics LIKE ?)';
      params.push('%School%', '%school%', '%student%');
    }

    const result = this.db.prepare(query).get(...params) as any;

    return {
      total_incidents: result.total_incidents || 0,
      total_killed: result.total_killed || 0,
      total_injured: result.total_injured || 0,
    };
  }

  getStates(): StateCount[] {
    const query = `
      SELECT 
        state,
        COUNT(*) as count
      FROM incidents 
      GROUP BY state 
      ORDER BY count DESC, state ASC
    `;

    return this.db.prepare(query).all() as StateCount[];
  }

  clearAll(): void {
    this.db.exec('DELETE FROM incidents');
  }

  close(): void {
    this.db.close();
  }
}

export const db = new DatabaseService(); 