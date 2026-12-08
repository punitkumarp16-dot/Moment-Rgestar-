export interface MovementEntry {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  reason: string;
  outTime: string; // e.g. "10:30 AM"
  expectedInTime: string; // e.g. "01:00 PM"
  outSign: string; // base64 data url or signature text
  actualInTime?: string; // e.g. "12:45 PM"
  returnSign?: string; // base64 data url or signature text
  createdAt: number;
  updatedAt: number;
}
