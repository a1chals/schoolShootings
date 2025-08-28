import { Router, Request, Response } from 'express';
import { db } from '../db';
import { IncidentsResponse, ApiError } from '../types';

const router = Router();

// GET /api/states - Get all states with incident counts
router.get('/states', (req: Request, res: Response) => {
  try {
    const states = db.getStates();
    res.json(states);
  } catch (error) {
    console.error('Error fetching states:', error);
    const apiError: ApiError = {
      error: 'Internal server error',
      message: 'Failed to fetch states'
    };
    res.status(500).json(apiError);
  }
});

// GET /api/summary - Get summary statistics
router.get('/summary', (req: Request, res: Response) => {
  try {
    const { state, start, end } = req.query;
    
    const summary = db.getSummary(
      state as string,
      start as string,
      end as string
    );
    
    res.json(summary);
  } catch (error) {
    console.error('Error fetching summary:', error);
    const apiError: ApiError = {
      error: 'Internal server error',
      message: 'Failed to fetch summary'
    };
    res.status(500).json(apiError);
  }
});

// GET /api/incidents - Get incidents with filtering and pagination
router.get('/incidents', (req: Request, res: Response) => {
  try {
    const { 
      state, 
      start, 
      end, 
      schoolOnly,
      limit = '100', 
      offset = '0' 
    } = req.query;
    
    // Validate and parse pagination parameters
    const parsedLimit = Math.min(Math.max(parseInt(limit as string) || 100, 1), 1000);
    const parsedOffset = Math.max(parseInt(offset as string) || 0, 0);
    
    // Validate date formats if provided
    if (start && !/^\d{4}-\d{2}-\d{2}$/.test(start as string)) {
      const apiError: ApiError = {
        error: 'Invalid start date',
        message: 'Start date must be in YYYY-MM-DD format'
      };
      return res.status(400).json(apiError);
    }
    
    if (end && !/^\d{4}-\d{2}-\d{2}$/.test(end as string)) {
      const apiError: ApiError = {
        error: 'Invalid end date',
        message: 'End date must be in YYYY-MM-DD format'
      };
      return res.status(400).json(apiError);
    }
    
    // Parse schoolOnly parameter
    const isSchoolOnly = schoolOnly === 'true';
    
    // Fetch incidents and total count
    const { incidents, total } = db.getIncidents(
      state as string,
      start as string,
      end as string,
      isSchoolOnly,
      parsedLimit,
      parsedOffset
    );
    
    // Get summary for the same filters
    const summary = db.getSummary(
      state as string,
      start as string,
      end as string,
      isSchoolOnly
    );
    
    // Calculate pagination info
    const page = Math.floor(parsedOffset / parsedLimit) + 1;
    const totalPages = Math.ceil(total / parsedLimit);
    
    const response: IncidentsResponse = {
      incidents,
      summary,
      pagination: {
        total,
        page,
        limit: parsedLimit,
        total_pages: totalPages
      }
    };
    
    res.json(response);
  } catch (error) {
    console.error('Error fetching incidents:', error);
    const apiError: ApiError = {
      error: 'Internal server error',
      message: 'Failed to fetch incidents'
    };
    res.status(500).json(apiError);
  }
});

export default router; 