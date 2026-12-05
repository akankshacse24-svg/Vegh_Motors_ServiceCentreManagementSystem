
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes, randomUUID } from 'crypto';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const customer = await getSession();

  if (!customer) {
    return NextResponse.json(
      { success: false, message: 'Please log in first.' },
      { status: 401 }
    );
  }

  let connection;

  try {
    const body = await request.json();

    const manufacturer =
      typeof body.manufacturer === 'string'
        ? body.manufacturer.trim() : '';

    const model =
      typeof body.model === 'string' ? body.model.trim() : '';

    const registration =
      typeof body.registration === 'string'
        ? body.registration.trim().toUpperCase() : '';

    const year = Number(body.year);
    const odometer = Number(body.odometer);

    const fuel = body.fuel;
    const service = typeof body.service === 'string'
      ? body.service.trim() : '';

    const issue = typeof body.issue === 'string'
      ? body.issue.trim() : '';

    const date = typeof body.date === 'string' ? body.date : '';
    const time = typeof body.time === 'string' ? body.time : '';

    const pickup = body.pickup === true;
    const roadside = body.roadside === true;

    if (
      manufacturer.length < 2 ||
      model.length < 2 ||
      registration.length < 4 ||
      !Number.isInteger(year) ||
      year < 1980 ||
      year > new Date().getFullYear() ||
      !Number.isInteger(odometer) ||
      odometer < 0 ||
      !['Petrol', 'Electric', 'Other'].includes(fuel) ||
      service.length < 2 ||
      issue.length < 10 ||
      issue.length > 5000 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !['9:00 AM–11:00 AM', '11:00 AM–1:00 PM',
        '2:00 PM–4:00 PM', '4:00 PM–6:00 PM'].includes(time)
    ) {
      return NextResponse.json(
        { success: false, message: 'Please provide valid booking details.' },
        { status: 400 }
      );
    }

    
const dateFormatIsValid = /^\d{4}-\d{2}-\d{2}$/.test(date);

const [dateYear, dateMonth, dateDay] = dateFormatIsValid
  ? date.split('-').map(Number)
  : [0, 0, 0];

// Validate that the date actually exists on the calendar.
const parsedDate = new Date(Date.UTC(dateYear, dateMonth - 1, dateDay));

const isValidCalendarDate =
  dateFormatIsValid &&
  parsedDate.getUTCFullYear() === dateYear &&
  parsedDate.getUTCMonth() === dateMonth - 1 &&
  parsedDate.getUTCDate() === dateDay;

// Get today's date using the server's local calendar date.
const now = new Date();

const today =
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

if (!isValidCalendarDate || date < today) {
  return NextResponse.json(
    { success: false, message: 'Please select a valid future date.' },
    { status: 400 }
  );
}


    connection = await pool.getConnection();
    await connection.beginTransaction();

        // Verify that the requested service exists and is active.
    const [serviceRows] = await connection.execute(
      `SELECT id
       FROM services
       WHERE name = ? AND is_active = 1
       LIMIT 1
       FOR SHARE`,
      [service]
    );

    if ((serviceRows as { id: string }[]).length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message: 'This service is unavailable. Please select an active service.',
        },
        { status: 400 }
      );
    }

    // Find this customer's motorcycle, if already registered.
    const [existingRows] = await connection.execute(
      `SELECT id FROM motorcycles
       WHERE registration_number = ? AND customer_id = ?
       LIMIT 1`,
      [registration, customer.customerId]
    );

    const existing = existingRows as { id: string }[];
    let motorcycleId: string;

    if (existing.length > 0) {
      motorcycleId = existing[0].id;

      await connection.execute(
        `UPDATE motorcycles
         SET manufacturer = ?, model = ?, manufacture_year = ?,
             fuel_type = ?, odometer = ?
         WHERE id = ? AND customer_id = ?`,
        [
          manufacturer, model, year, fuel, odometer,
          motorcycleId, customer.customerId,
        ]
      );
    } else {
      motorcycleId = randomUUID();

      await connection.execute(
        `INSERT INTO motorcycles
         (id, customer_id, manufacturer, model, registration_number,
          manufacture_year, fuel_type, odometer)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          motorcycleId, customer.customerId, manufacturer, model,
          registration, year, fuel, odometer,
        ]
      );
    }

    const bookingId = randomUUID();
    const reference = `VM-${new Date().getFullYear()}-${randomBytes(3)
      .toString('hex').toUpperCase()}`;

    await connection.execute(
      `INSERT INTO bookings
       (id, reference_number, customer_id, motorcycle_id,
        manufacturer, motorcycle_model, registration_number,
        service_type, issue_description, preferred_date,
        preferred_time, pickup_drop_required,
        roadside_assistance_required, status, customer_approval)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        bookingId, reference, customer.customerId, motorcycleId,
        manufacturer, model, registration, service, issue, date,
        time, pickup, roadside, 'REQUEST_RECEIVED', 'Pending',
      ]
    );

    await connection.execute(
      `INSERT INTO booking_status_history
       (id, booking_id, previous_status, new_status, changed_by, remarks)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        randomUUID(), bookingId, null, 'REQUEST_RECEIVED',
        'CUSTOMER', 'Initial booking request submitted.',
      ]
    );

    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message: 'Booking request saved successfully.',
        booking: {
          id: bookingId,
          referenceNumber: reference,
          status: 'REQUEST_RECEIVED',
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    const dbError = error as { code?: string };

    if (dbError.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        {
          success: false,
          message: 'This motorcycle registration number is already registered to another account.',
        },
        { status: 409 }
      );
    }

    console.error('Booking creation error:', error);

    return NextResponse.json(
      { success: false, message: 'Unable to save booking. Please try again.' },
      { status: 500 }
    );
  } finally {
    connection?.release();
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const reference = searchParams.get('reference')?.trim();
    const phone = searchParams.get('phone')?.trim();

    // Public booking tracking using reference + registered mobile.
    if (reference || phone) {
      if (
        !reference ||
        !phone ||
        !/^[6-9]\d{9}$/.test(phone)
      ) {
        return NextResponse.json(
          { success: false, message: 'Enter a valid booking reference and mobile number.' },
          { status: 400 }
        );
      }

      const [rows] = await pool.execute(
        `SELECT
          b.reference_number AS referenceNumber,
          b.manufacturer,
          b.motorcycle_model AS motorcycleModel,
          b.service_type AS serviceType,
          DATE_FORMAT(b.preferred_date, '%Y-%m-%d') AS preferredDate,
          b.preferred_time AS preferredTime,
          b.status
         FROM bookings b
         INNER JOIN customers c ON c.id = b.customer_id
         WHERE b.reference_number = ?
           AND c.phone = ?
         LIMIT 1`,
        [reference, phone]
      );

      const bookings = rows as Record<string, unknown>[];

      if (bookings.length === 0) {
        return NextResponse.json(
          { success: false, message: 'No matching booking was found.' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        booking: bookings[0],
      });
    }

    // Existing logged-in customer's booking history.
    const customer = await getSession();

    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Please log in first.' },
        { status: 401 }
      );
    }

    const [rows] = await pool.execute(
      `SELECT
        id,
        reference_number AS referenceNumber,
        manufacturer,
        motorcycle_model AS motorcycleModel,
        registration_number AS registrationNumber,
        service_type AS serviceType,
        preferred_date AS preferredDate,
        preferred_time AS preferredTime,
        status,
        estimated_cost AS estimatedCost,
        final_cost AS finalCost,
        created_at AS createdAt
       FROM bookings
       WHERE customer_id = ?
       ORDER BY created_at DESC`,
      [customer.customerId]
    );

    return NextResponse.json({
      success: true,
      bookings: rows,
    });
  } catch (error) {
    console.error('Booking retrieval error:', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to retrieve booking information.',
      },
      { status: 500 }
    );
  }
}
