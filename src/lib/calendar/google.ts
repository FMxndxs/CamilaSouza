import 'server-only';

import { google } from 'googleapis';
import type { calendar_v3 } from 'googleapis';

/**
 * Google Calendar integration for mirroring Camila Souza bookings
 * Uses Service Account for server-to-server authentication
 * Ported from FMxndxs/TattooRepo with status field support (tentative/confirmed)
 */

interface CreateCalendarEventParams {
  title: string;
  description?: string;
  startTime: string; // ISO datetime string
  endTime: string; // ISO datetime string
  status?: 'tentative' | 'confirmed'; // Default: 'tentative' for pending bookings
  attendeeEmail?: string;
}

interface UpdateCalendarEventParams extends CreateCalendarEventParams {
  eventId: string;
}

/**
 * Create Google Calendar API client using Service Account
 */
function createCalendarClient() {
  const saEmail = process.env.GOOGLE_SA_EMAIL;
  const saPrivateKey = process.env.GOOGLE_SA_PRIVATE_KEY;
  const calendarId = process.env.GOOGLE_CALENDAR_ID;

  if (!saEmail || !saPrivateKey || !calendarId) {
    throw new Error(
      'Google Service Account not configured: missing GOOGLE_SA_EMAIL, GOOGLE_SA_PRIVATE_KEY, or GOOGLE_CALENDAR_ID'
    );
  }

  // Replace escaped newlines in the private key
  const privateKey = saPrivateKey.replace(/\\n/g, '\n');

  const auth = new google.auth.JWT({
    email: saEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/calendar'],
  });

  const calendar = google.calendar({ version: 'v3', auth });

  return { calendar, calendarId };
}

/**
 * Create a new event in Google Calendar
 * Sets status to 'tentative' by default for pending bookings
 */
export async function createCalendarEvent(
  params: CreateCalendarEventParams
): Promise<string> {
  const { calendar, calendarId } = createCalendarClient();

  const event: calendar_v3.Schema$Event = {
    summary: params.title,
    description: params.description,
    start: {
      dateTime: params.startTime,
      timeZone: 'America/Sao_Paulo',
    },
    end: {
      dateTime: params.endTime,
      timeZone: 'America/Sao_Paulo',
    },
    status: params.status ?? 'tentative',
    conferenceData: undefined,
  };

  if (params.attendeeEmail) {
    event.attendees = [
      {
        email: params.attendeeEmail,
        responseStatus: 'needsAction',
      },
    ];
  }

  try {
    const response = await calendar.events.insert({
      calendarId: calendarId,
      requestBody: event,
    });

    if (!response.data.id) {
      throw new Error('No event ID returned from Google Calendar');
    }

    return response.data.id;
  } catch (error) {
    // Re-throw with more context
    throw new Error(
      `Failed to create Google Calendar event: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Update an existing event in Google Calendar
 * Used when booking status changes from pending_confirmation → confirmed
 */
export async function updateCalendarEvent(
  params: UpdateCalendarEventParams
): Promise<void> {
  const { calendar, calendarId } = createCalendarClient();

  const event: calendar_v3.Schema$Event = {
    summary: params.title,
    description: params.description,
    start: {
      dateTime: params.startTime,
      timeZone: 'America/Sao_Paulo',
    },
    end: {
      dateTime: params.endTime,
      timeZone: 'America/Sao_Paulo',
    },
    status: params.status ?? 'tentative',
  };

  if (params.attendeeEmail) {
    event.attendees = [
      {
        email: params.attendeeEmail,
        responseStatus: 'accepted',
      },
    ];
  }

  try {
    await calendar.events.patch({
      calendarId: calendarId,
      eventId: params.eventId,
      requestBody: event,
    });
  } catch (error) {
    throw new Error(
      `Failed to update Google Calendar event: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Busy intervals on the calendar — includes events created outside the app
 * (e.g. Camila blocking time directly in Google Calendar), so online booking
 * respects them even though they never touch our database.
 */
export interface BusyInterval {
  start: string;
  end: string;
}

/**
 * Query Google Calendar free/busy for a time range.
 * Used to make manually-created Google Calendar events (not created via this
 * app) also block slots in the online booking flow.
 */
export async function getGoogleBusyIntervals(
  from: string,
  to: string
): Promise<BusyInterval[]> {
  const { calendar, calendarId } = createCalendarClient();

  const response = await calendar.freebusy.query({
    requestBody: {
      timeMin: from,
      timeMax: to,
      items: [{ id: calendarId }],
    },
  });

  const busy = response.data.calendars?.[calendarId]?.busy ?? [];
  return busy
    .filter((b) => b.start && b.end)
    .map((b) => ({ start: b.start as string, end: b.end as string }));
}

/**
 * Delete an event from Google Calendar
 * Used when booking is cancelled
 */
export async function deleteCalendarEvent(eventId: string): Promise<void> {
  const { calendar, calendarId } = createCalendarClient();

  try {
    await calendar.events.delete({
      calendarId: calendarId,
      eventId: eventId,
    });
  } catch (error) {
    throw new Error(
      `Failed to delete Google Calendar event: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
