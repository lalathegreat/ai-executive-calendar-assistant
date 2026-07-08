export interface TimeRange {
  start: Date;
  end: Date;
}

export interface BookingEvent {
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  attendeeEmail: string;
  attendeeName?: string;
}

export interface CalendarClient {
  getBusyTimes(start: Date, end: Date): Promise<TimeRange[]>;
  createEvent(event: BookingEvent): Promise<string>; // returns externalEventId
  deleteEvent(externalId: string): Promise<void>;
}

export class GoogleCalendarClient implements CalendarClient {
  private credentialKey: any;

  constructor(credentialKey: any) {
    this.credentialKey = credentialKey;
  }

  async getBusyTimes(start: Date, end: Date): Promise<TimeRange[]> {
    console.log(`[GoogleCalendar] Fetching busy times between ${start.toISOString()} and ${end.toISOString()}`);
    
    // In development or if the credential key is a mock, simulate a busy block to demonstrate conflict detection
    if (this.credentialKey?.isMock || process.env.NODE_ENV === "development") {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      // Let's set a busy slot from 14:00 to 16:00 UTC tomorrow
      const busyStart = new Date(Date.UTC(tomorrow.getUTCFullYear(), tomorrow.getUTCMonth(), tomorrow.getUTCDate(), 14, 0, 0, 0));
      const busyEnd = new Date(Date.UTC(tomorrow.getUTCFullYear(), tomorrow.getUTCMonth(), tomorrow.getUTCDate(), 16, 0, 0, 0));
      
      return [{ start: busyStart, end: busyEnd }];
    }

    // Production Google Calendar API implementation would fetch via googleapis:
    // const response = await calendar.freebusy.query({ requestBody: { timeMin, timeMax, items } });
    return [];
  }

  async createEvent(event: BookingEvent): Promise<string> {
    console.log(`[GoogleCalendar] Creating event: ${event.title}`);
    return `google-mock-event-${Date.now()}`;
  }

  async deleteEvent(externalId: string): Promise<void> {
    console.log(`[GoogleCalendar] Deleting event: ${externalId}`);
  }
}

export class OutlookCalendarClient implements CalendarClient {
  private credentialKey: any;

  constructor(credentialKey: any) {
    this.credentialKey = credentialKey;
  }

  async getBusyTimes(start: Date, end: Date): Promise<TimeRange[]> {
    console.log(`[OutlookCalendar] Fetching busy times between ${start.toISOString()} and ${end.toISOString()}`);
    return [];
  }

  async createEvent(event: BookingEvent): Promise<string> {
    console.log(`[OutlookCalendar] Creating event: ${event.title}`);
    return `outlook-mock-event-${Date.now()}`;
  }

  async deleteEvent(externalId: string): Promise<void> {
    console.log(`[OutlookCalendar] Deleting event: ${externalId}`);
  }
}

export function getCalendarClient(credential: { type: string; key: any }): CalendarClient {
  if (credential.type === "google_calendar") {
    return new GoogleCalendarClient(credential.key);
  } else if (credential.type === "outlook_calendar") {
    return new OutlookCalendarClient(credential.key);
  }
  throw new Error(`Unsupported calendar type: ${credential.type}`);
}
