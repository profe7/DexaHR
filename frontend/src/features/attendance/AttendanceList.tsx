import { useState } from 'react';
import { PaginationControls } from '../../components/PaginationControls';
import { useCursorPage } from '../../components/useCursorPage';
import { listAttendance, type AttendanceRecord } from './attendance.api';
import { AttendancePhotoPreview } from './AttendancePhotoPreview';
import './attendance.css';

export function AttendanceList({ accessToken }: { accessToken: string }) {
  const page = useCursorPage(
    listAttendance,
    accessToken,
    'Could not load attendance records.',
  );
  const records = page.items;
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(
    null,
  );

  return (
    <section aria-labelledby="attendance-title">
      <h1 className="workspace-heading" id="attendance-title">
        Attendance records
      </h1>
      {page.errorMessage && (
        <div className="list-error">
          <p className="attendance-error" role="alert">
            {page.errorMessage}
          </p>
          <button
            className="secondary-button"
            type="button"
            onClick={page.reload}
          >
            Try again
          </button>
        </div>
      )}
      {page.isLoading && (
        <p className="workspace-panel attendance-notice" role="status">
          Loading attendance…
        </p>
      )}
      {records?.length === 0 && (
        <p className="workspace-panel attendance-notice">
          {page.pageNumber === 1
            ? 'No check-ins yet.'
            : 'No check-ins on this page.'}
        </p>
      )}

      {records && records.length > 0 && (
        <div
          className="workspace-panel attendance-table-wrap"
          role="region"
          aria-labelledby="attendance-title"
          tabIndex={0}
        >
          <table className="attendance-table">
            <thead>
              <tr>
                <th scope="col">Employee</th>
                <th scope="col">Submitted at</th>
                <th scope="col">Evidence</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>{record.employee.fullName}</td>
                  <td>
                    <time dateTime={record.submittedAt}>
                      {new Date(record.submittedAt).toLocaleString()}
                    </time>
                  </td>
                  <td>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => setSelectedRecord(record)}
                      aria-label={`View photo for ${record.employee.fullName}, check-in ${record.id}`}
                    >
                      View photo
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <PaginationControls
        label="Attendance pages"
        pageNumber={page.pageNumber}
        hasNext={page.hasNext}
        isLoading={page.isLoading}
        onPrevious={() => {
          setSelectedRecord(null);
          page.previousPage();
        }}
        onNext={() => {
          setSelectedRecord(null);
          page.nextPage();
        }}
      />
      {selectedRecord && (
        <AttendancePhotoPreview
          key={selectedRecord.id}
          accessToken={accessToken}
          attendanceId={selectedRecord.id}
          employeeName={selectedRecord.employee.fullName}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </section>
  );
}
