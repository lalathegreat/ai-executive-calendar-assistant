# Calendso (Cal.com) Architecture Reference Notes

This document provides a structural and architectural analysis of Calendso (the foundation of Cal.com) to guide the design of our AI-native scheduling application. As per AGPLv3 compliance, this analysis is strictly for conceptual and design reference; no code is copied.

---

## 1. Data Modeling: Event Types, Availability, and Bookings

### Event Types
Event Types define the templates for scheduling. In Calendso, they are modeled to encompass:
*   **Core Metadata:** `title`, `slug` (for booking links), `description`, and `length` (duration in minutes).
*   **Routing & Ownership:** Links to an owner (`User`) or multiple hosts (`Host` / `Team` relationships).
*   **Booking Settings:** `minimumBookingNotice` (lead time required before a slot can be booked), `beforeEventBuffer`, and `afterEventBuffer` (time added around events to prevent back-to-back fatigue).
*   **Booking Constraints:** `bookingLimits` (caps on bookings per day/week/month/year) and `durationLimits`.
*   **Scheduling Links:** An optional relation to a specific `Schedule` entity. If not provided, it falls back to the user's default schedule.

### Availability & Schedules
Calendso decouples availability rules from the user profile using a hierarchical model:
*   **`Schedule` Model:** Acts as a grouping entity for availability sets, belonging to a `User`. It contains a name, a time zone, and has a one-to-many relationship with `Availability`.
*   **`Availability` Model:** Represents a single range of available time.
    *   **Weekly Recurring Availability:** Mapped via a `days` field (array of integers `[0..6]` where 0 is Sunday, 6 is Saturday) and database `Time` columns (`startTime`, `endTime` stored without date/timezone).
    *   **Date Overrides (Exceptions):** Represented by setting the `date` field (date-only database type). If a date is present, it acts as a slot override for that specific date (either blocking the day or offering special hours).
*   **Dynamic Localization (`getWorkingHours`):**
    Since recurring times are stored in UTC or a reference timezone, Calendso dynamically localizes these ranges on-the-fly to the requested timezone by shifting times and days. If a time shift causes a slot to overflow past midnight, it splits or wraps the slot into the previous or next day index.

### Bookings
Bookings represent confirmed scheduling instances:
*   **Core Fields:** `startTime` and `endTime` (stored as full UTC timestamps), `status` enum (`ACCEPTED`, `PENDING`, `CANCELLED`, `REJECTED`), `title`, and `description`.
*   **Participants:** Attendees are modeled in a separate `Attendee` table linked to the `Booking` (with email, name, and timezone).
*   **Integration Mappings:** `BookingReference` stores links to external calendar event IDs (e.g., Google Calendar event UID, Zoom meeting ID) created for this booking.

---

## 2. Calendar Sync & Conflict Detection

### Integration Architecture
All calendar sync integrations (Google Calendar, Outlook/Office 365, CalDAV, Apple Calendar) are built as separate packages/apps under a unified folder (`packages/app-store/`):
*   **OAuth Credentials:** Stored in the `Credential` table. It holds `type` (integration identifier), App ID, and keys (encrypted at rest).
*   **Target/Destination Calendar:** Mapped via a `DestinationCalendar` record associated with a user or specific event type. This points to the external calendar ID where new bookings should be created.
*   **Conflict Calendars:** Mapped via `SelectedCalendar` records. A user can select multiple external calendars (both primary and secondary) to check for conflicts.

### Conflict Detection Engine
The availability and conflict check is performed dynamically when a slot search is requested for a date range `[dateFrom, dateTo]`:
1.  **Generate Base Slots:** Build the user's base date ranges using their localized `Schedule` and weekly `Availability` rules (including date overrides and holidays).
2.  **Fetch Internal Busy Times:** Fetch all bookings stored in the local database for the user within the range where `status = ACCEPTED` (plus any `PENDING` bookings that block slots). Adjust the busy times outwards by the event type's `beforeEventBuffer` and `afterEventBuffer`.
3.  **Fetch External Busy Times:** In parallel, query all selected external calendars (via the unified `Calendar` interface implementation for Google/Outlook/CalDAV) using the encrypted credentials.
    *   **Range Expansion:** The search query window is expanded (e.g., subtract 11 hours from start, add 14 hours to end) to capture overlapping times from different time zones.
4.  **Aggregate & Subtract:**
    *   Combine internal busy blocks and external calendar busy blocks (after adding buffer margins).
    *   Perform a subtraction operation (e.g., using `subtract(dateRanges, busyTimes)` or an interval tree solver) to subtract the combined busy intervals from the base availability intervals.
    *   Filter out slots that are smaller than the requested event type's `length`.

---

## 3. Timezone Handling

Timezone correctness is maintained by separating internal representation from external rendering:

*   **Database Standard:** All specific timestamps (bookings, overrides, logs) are saved in the database as UTC.
*   **Time-Only Storage:** Recurring availability times (e.g., 9:00 AM - 5:00 PM) are stored using Postgres `TIME` data types (time-of-day only).
*   **Dynamic Localization:**
    *   When checking availability, the engine takes the database `TIME` values and parses them in the context of the user's specific timezone (e.g., `America/New_York`) to construct actual absolute UTC date-times for the target range.
    *   It uses `dayjs.tz` and `dayjs.utc` to calculate offsets and handle Daylight Saving Time (DST) changes correctly based on the target date.
*   **Booker Local Conversion:**
    *   The engine calculates the free slots in UTC.
    *   Before rendering the booking page, the UTC slots are converted into the booker's local timezone (sent in the query params or auto-detected by the browser). This ensures the booker sees times in their timezone while all backend conflict detection happens in absolute UTC.
