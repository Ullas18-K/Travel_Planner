// Simple in-memory calendar (no MCP server needed)
const trips = [];

export async function checkAvailability({ start_date, end_date }) {
  try {
    const conflicts = trips.filter(trip => {
      // Simple date overlap check
      return (trip.start_date <= end_date && trip.end_date >= start_date);
    });
    
    return {
      available: conflicts.length === 0,
      conflicts: conflicts.length,
      message: conflicts.length === 0 ? 'Dates are available' : `${conflicts.length} trip(s) overlap with these dates`
    };
  } catch (err) {
    return { error: `Calendar check failed: ${err.message}` };
  }
}

export async function scheduleTrip({ title, start_date, end_date }) {
  try {
    const trip = {
      id: Date.now(),
      title,
      start_date,
      end_date,
      created_at: new Date().toISOString()
    };
    
    trips.push(trip);
    
    return {
      success: true,
      trip,
      message: `Trip "${title}" scheduled from ${start_date} to ${end_date}`
    };
  } catch (err) {
    return { error: `Trip scheduling failed: ${err.message}`, message: 'Trip not scheduled' };
  }
}

export async function closeCalendarMCP() {
  // No cleanup needed for in-memory storage
}
