import { useState } from 'react';
import { AttendanceList } from '../attendance/AttendanceList';
import { EmployeeList } from '../employees/EmployeeList';

type HrView = 'attendance' | 'employees';

export function HrWorkspace({ accessToken }: { accessToken: string }) {
  const [view, setView] = useState<HrView>('attendance');

  return (
    <>
      <div className="hr-view-switcher" role="group" aria-label="HR views">
        <button
          className="secondary-button"
          type="button"
          aria-pressed={view === 'attendance'}
          onClick={() => setView('attendance')}
        >
          Attendance
        </button>
        <button
          className="secondary-button"
          type="button"
          aria-pressed={view === 'employees'}
          onClick={() => setView('employees')}
        >
          Employees
        </button>
      </div>

      {view === 'attendance' ? (
        <AttendanceList accessToken={accessToken} />
      ) : (
        <EmployeeList accessToken={accessToken} />
      )}
    </>
  );
}
