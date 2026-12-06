import { useEffect, useState } from 'react';
import { fetchAttendancePhoto } from './attendance.api';
import './attendance.css';

type AttendancePhotoPreviewProps = {
  accessToken: string;
  attendanceId: number;
  employeeName: string;
  onClose: () => void;
};

export function AttendancePhotoPreview({
  accessToken,
  attendanceId,
  employeeName,
  onClose,
}: AttendancePhotoPreviewProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;

    fetchAttendancePhoto(accessToken, attendanceId, controller.signal)
      .then((photo) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(photo);
        setPhotoUrl(objectUrl);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error ? error.message : 'Could not load the photo.',
        );
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [accessToken, attendanceId]);

  return (
    <section
      className="attendance-panel photo-preview"
      aria-labelledby="photo-preview-title"
    >
      <div className="photo-preview-header">
        <h2 id="photo-preview-title">Attendance photo for {employeeName}</h2>
        <button className="secondary-button" type="button" onClick={onClose}>
          Close photo
        </button>
      </div>
      {errorMessage && (
        <p className="attendance-error" role="alert">
          {errorMessage}
        </p>
      )}
      {!errorMessage && !photoUrl && (
        <p className="attendance-notice" role="status">
          Loading photo…
        </p>
      )}
      {photoUrl && (
        <img
          className="photo-preview-image"
          src={photoUrl}
          alt={`Attendance photo submitted by ${employeeName}`}
        />
      )}
    </section>
  );
}
