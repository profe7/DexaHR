import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AttendanceList } from './AttendanceList';
import { CheckInForm } from './CheckInForm';

const fetchMock = vi.fn<typeof fetch>();
const submittedAt = '2026-12-07T08:00:00.000Z';
const records = [
  { id: 8, submittedAt, employee: { id: 2, fullName: 'Ayu' } },
  { id: 7, submittedAt, employee: { id: 1, fullName: 'Bima' } },
];

function selectPhoto(input: HTMLInputElement, photo: File) {
  const selection = new DataTransfer();
  selection.items.add(photo);
  input.files = selection.files;
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

describe('employee check-in', () => {
  it('uploads the selected file with a bearer token and renders the server receipt', async () => {
    const user = userEvent.setup();
    const photo = new File(['test image'], 'check-in.png', {
      type: 'image/png',
    });
    fetchMock.mockResolvedValueOnce(
      Response.json({ id: 8, employeeId: 2, submittedAt }, { status: 201 }),
    );
    render(<CheckInForm accessToken="employee-token" />);
    const input = screen.getByLabelText<HTMLInputElement>('Attendance photo');
    const onReset = vi.fn();
    input.form?.addEventListener('reset', onReset);

    selectPhoto(input, photo);
    await user.click(screen.getByRole('button', { name: 'Submit check-in' }));

    const receipt = await screen.findByRole('status');
    expect(receipt.textContent).toContain('Check-in #8');
    expect(receipt.querySelector('time')?.dateTime).toBe(submittedAt);
    expect(onReset).toHaveBeenCalledOnce();
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/attendance');
    expect(request?.method).toBe('POST');
    expect(request?.headers).toEqual({
      Authorization: 'Bearer employee-token',
    });
    const body = request?.body;
    expect(body).toBeInstanceOf(FormData);
    if (!(body instanceof FormData))
      throw new Error('Expected a multipart body');
    expect(body.get('photo')).toMatchObject({
      name: photo.name,
      type: photo.type,
      size: photo.size,
    });
  });

  it('keeps the selected photo and shows the server error if submission fails', async () => {
    const user = userEvent.setup();
    const photo = new File(['test image'], 'check-in.jpg', {
      type: 'image/jpeg',
    });
    fetchMock.mockResolvedValueOnce(
      Response.json({ errorCode: 'ATTENDANCE_SAVE_FAILED' }, { status: 500 }),
    );
    render(<CheckInForm accessToken="employee-token" />);
    const input = screen.getByLabelText<HTMLInputElement>('Attendance photo');

    selectPhoto(input, photo);
    await user.click(screen.getByRole('button', { name: 'Submit check-in' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Could not confirm that your check-in was saved.',
    );
    expect(input.files?.[0]?.name).toBe(photo.name);
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('HR attendance', () => {
  it('shows an empty state when there are no check-ins', async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({ items: [], nextCursor: null }),
    );
    render(<AttendanceList accessToken="hr-token" />);

    await screen.findByText('No check-ins yet.');
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('loads the next attendance page with an encoded cursor and can return', async () => {
    const user = userEvent.setup();
    const cursor = `${submittedAt}|${records[0].id}`;
    const firstPage = { items: [records[0]], nextCursor: cursor };
    fetchMock
      .mockResolvedValueOnce(Response.json(firstPage))
      .mockResolvedValueOnce(
        Response.json({ items: [records[1]], nextCursor: null }),
      )
      .mockResolvedValueOnce(Response.json(firstPage));
    render(<AttendanceList accessToken="hr-token" />);

    await screen.findByRole('cell', { name: 'Ayu' });
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByRole('cell', { name: 'Bima' });
    expect(screen.getByText('Page 2')).toBeDefined();
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Next' }).disabled,
    ).toBe(true);
    expect(fetchMock.mock.calls[1][0]).toBe(
      `/api/attendance/page?after=${encodeURIComponent(cursor)}`,
    );

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    await screen.findByRole('cell', { name: 'Ayu' });
    expect(fetchMock.mock.calls[2][0]).toBe('/api/attendance/page');
  });

  it('opens the selected photo and releases image URLs when switching and closing', async () => {
    const user = userEvent.setup();
    const createObjectURL = vi
      .fn()
      .mockReturnValueOnce('blob:photo-8')
      .mockReturnValueOnce('blob:photo-7');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal(
      'URL',
      Object.assign(class extends URL {}, { createObjectURL, revokeObjectURL }),
    );
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ items: records, nextCursor: null }),
      )
      .mockResolvedValueOnce(
        new Response('image bytes', {
          headers: { 'Content-Type': 'image/png' },
        }),
      )
      .mockResolvedValueOnce(
        new Response('other image bytes', {
          headers: { 'Content-Type': 'image/jpeg' },
        }),
      );
    render(<AttendanceList accessToken="hr-token" />);

    await user.click(
      await screen.findByRole('button', {
        name: 'View photo for Ayu, check-in 8',
      }),
    );
    expect(
      (
        await screen.findByRole('img', {
          name: 'Attendance photo submitted by Ayu',
        })
      ).getAttribute('src'),
    ).toBe('blob:photo-8');
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/attendance/8/photo',
      expect.objectContaining({
        headers: { Authorization: 'Bearer hr-token' },
      }),
    );

    await user.click(
      screen.getByRole('button', { name: 'View photo for Bima, check-in 7' }),
    );
    expect(
      (
        await screen.findByRole('img', {
          name: 'Attendance photo submitted by Bima',
        })
      ).getAttribute('src'),
    ).toBe('blob:photo-7');
    expect(fetchMock.mock.calls[1][1]?.signal?.aborted).toBe(true);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo-8');

    await user.click(screen.getByRole('button', { name: 'Close photo' }));
    expect(screen.queryByRole('img')).toBeNull();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo-7');
  });

  it('shows the catalog message if a selected attendance record has disappeared', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ items: records, nextCursor: null }),
      )
      .mockResolvedValueOnce(
        Response.json({ errorCode: 'ATTENDANCE_NOT_FOUND' }, { status: 404 }),
      );
    render(<AttendanceList accessToken="hr-token" />);

    await user.click(
      await screen.findByRole('button', {
        name: 'View photo for Ayu, check-in 8',
      }),
    );

    expect((await screen.findByRole('alert')).textContent).toBe(
      'This attendance record could not be found.',
    );
    expect(screen.queryByRole('img')).toBeNull();
  });
});
