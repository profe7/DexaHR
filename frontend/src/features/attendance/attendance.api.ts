import { toApiError } from '../../api/api-errors';
import { pageUrl, type Page } from '../../api/pagination';

export type CheckInReceipt = {
  id: number;
  employeeId: number;
  submittedAt: string;
};

export async function submitCheckIn(
  accessToken: string,
  photo: File,
): Promise<CheckInReceipt> {
  const body = new FormData();
  body.append('photo', photo);

  const response = await fetch('/api/attendance', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body,
  });

  if (!response.ok) {
    throw await toApiError(response, 'CHECK_IN_FAILED');
  }

  return response.json();
}

export type AttendanceRecord = {
  id: number;
  submittedAt: string;
  employee: { id: number; fullName: string };
};

export async function listAttendance(
  accessToken: string,
  after: string | null,
  signal?: AbortSignal,
): Promise<Page<AttendanceRecord>> {
  const response = await fetch(pageUrl('/api/attendance/page', after), {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });

  if (!response.ok) {
    throw await toApiError(response, 'ATTENDANCE_LIST_FAILED');
  }

  return response.json();
}

export async function fetchAttendancePhoto(
  accessToken: string,
  attendanceId: number,
  signal?: AbortSignal,
): Promise<Blob> {
  const response = await fetch(`/api/attendance/${attendanceId}/photo`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal,
  });

  if (!response.ok) {
    throw await toApiError(response, 'ATTENDANCE_PHOTO_LOAD_FAILED');
  }

  return response.blob();
}
