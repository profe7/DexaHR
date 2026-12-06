import { useState, type FormEvent } from 'react';
import { submitCheckIn, type CheckInReceipt } from './attendance.api';
import './attendance.css';

type CheckInFormProps = {
  accessToken: string;
};

export function CheckInForm({ accessToken }: CheckInFormProps) {
  const [receipt, setReceipt] = useState<CheckInReceipt | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const photo = new FormData(form).get('photo');

    setErrorMessage('');
    setReceipt(null);

    if (!(photo instanceof File) || photo.size === 0) {
      setErrorMessage('Choose a photo to submit.');
      return;
    }

    setIsSubmitting(true);

    try {
      const saved = await submitCheckIn(accessToken, photo);
      setReceipt(saved);
      form.reset();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not submit your check-in.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="check-in" aria-labelledby="check-in-title">
      <h1 className="attendance-heading" id="check-in-title">
        WFH check-in
      </h1>
      <form className="attendance-panel check-in-form" onSubmit={handleSubmit}>
        <div className="photo-field">
          <label htmlFor="check-in-photo">Attendance photo</label>
          <p id="check-in-photo-help">Choose a JPEG or PNG under 5 MB.</p>
          <input
            id="check-in-photo"
            name="photo"
            type="file"
            accept="image/jpeg,image/png"
            aria-describedby="check-in-photo-help"
            required
            disabled={isSubmitting}
          />
        </div>

        <button
          className="check-in-submit"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting…' : 'Submit check-in'}
        </button>

        {errorMessage && (
          <p className="attendance-error" role="alert">
            {errorMessage}
          </p>
        )}
        {receipt && (
          <p className="attendance-success" role="status">
            Check-in #{receipt.id} recorded at{' '}
            <time dateTime={receipt.submittedAt}>
              {new Date(receipt.submittedAt).toLocaleString()}
            </time>
          </p>
        )}
      </form>
    </section>
  );
}
