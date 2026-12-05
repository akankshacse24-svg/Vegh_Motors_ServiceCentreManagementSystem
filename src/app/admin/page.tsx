
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Wrench,
  MessageSquare,
  LifeBuoy,
  Settings,
  Globe,
  LogOut,
  Bike,
  Menu,
  X,
} from 'lucide-react';

import { statusLabels } from '@/lib/storage';
import { BookingStatus } from '@/lib/types';

const statuses = Object.entries(statusLabels) as [
  BookingStatus,
  string
][];

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Bookings', icon: CalendarCheck },
  { label: 'Customers', icon: Users },
  { label: 'Services', icon: Wrench },
  { label: 'Complaints', icon: MessageSquare },
  { label: 'Roadside Requests', icon: LifeBuoy },
  { label: 'Website Settings', icon: Settings },
];

type Section = (typeof navItems)[number]['label'];

type Service = {
  id: string;
  name: string;
  description: string | null;
  estimatedPrice: number | string | null;
  isActive: number | boolean;
  createdAt?: string;
};

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [services, setServices] = useState<Service[]>([]);
const [serviceLoading, setServiceLoading] = useState(false);
const [serviceSaving, setServiceSaving] = useState(false);

const [showServiceForm, setShowServiceForm] = useState(false);
const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

const [serviceName, setServiceName] = useState('');
const [serviceDescription, setServiceDescription] = useState('');
const [servicePrice, setServicePrice] = useState('');
  const [activeSection, setActiveSection] =
    useState<Section>('Dashboard');
const defaultWebsiteSettings = {
  name: 'Vegh Motors',
  tagline: 'Independent multi-brand motorcycle service in Bengaluru',
  address: '',
  phone: '',
  whatsapp: '',
  email: '',
  hours: 'Monday–Saturday: 9:00 AM–1:00 PM and 2:00 PM–7:00 PM',
  landmark: 'Sivanchetti Gardens',
  mapQuery: 'Vegh Motors, Sivanchetti Gardens, Bengaluru',
};

const [websiteSettings, setWebsiteSettings] = useState(defaultWebsiteSettings);
const [settingsLoading, setSettingsLoading] = useState(false);
const [settingsSaving, setSettingsSaving] = useState(false);
const [settingsMessage, setSettingsMessage] = useState('');
const [settingsError, setSettingsError] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
const [customers, setCustomers] = useState<any[]>([]);
const [customerSearch, setCustomerSearch] = useState('');
const [customersLoading, setCustomersLoading] = useState(false);
const [customersError, setCustomersError] = useState('');
const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
const [customerDetailsLoading, setCustomerDetailsLoading] = useState(false);
const [customerDetailsError, setCustomerDetailsError] = useState('');

const [complaints, setComplaints] = useState<any[]>([]);
const [complaintsLoading, setComplaintsLoading] = useState(false);
const [complaintsError, setComplaintsError] = useState('');

const [complaintStatuses, setComplaintStatuses] = useState<Record<string, string>>({});
const [complaintResponses, setComplaintResponses] = useState<Record<string, string>>({});
const [complaintUpdatingId, setComplaintUpdatingId] = useState<string | null>(null);
const [complaintActionMessage, setComplaintActionMessage] = useState('');
// Roadside assistance requests
const [roadsideRequests, setRoadsideRequests] = useState<any[]>([]);
const [roadsideLoading, setRoadsideLoading] = useState(false);
const [roadsideError, setRoadsideError] = useState('');
const [roadsideUpdatingId, setRoadsideUpdatingId] = useState<string | null>(null);

  // Fetch all bookings from MySQL.
  async function loadBookings() {
    try {
      const response = await fetch('/api/admin/bookings');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load bookings.'
        );
      }

      setRows(data.bookings || []);
    } catch (error) {
      console.error('Loading admin bookings error:', error);
      alert('Unable to load bookings from the database.');
    }
  }

  // Fetch all services from MySQL.
async function loadServices() {
  setServiceLoading(true);

  try {
    const response = await fetch('/api/admin/services');
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Unable to load services.');
    }

    setServices(data.services || []);
  } catch (error) {
    console.error('Loading services error:', error);
    alert('Unable to load services from the database.');
  } finally {
    setServiceLoading(false);
  }
}

  // Verify admin session when the page loads.
  useEffect(() => {
    async function checkAdminSession() {
      try {
        const response = await fetch('/api/admin/session');
        const data = await response.json();

        const authenticated =
          response.ok && data.authenticated === true;

        setAuthed(authenticated);

        if (authenticated) {
          await loadBookings();
          await loadServices();
        }
      } catch {
        setAuthed(false);
      } finally {
        setCheckingSession(false);
      }
    }

    checkAdminSession();
  }, []);

  useEffect(() => {
  if (activeSection === 'Customers') {
    loadCustomers();
  }
}, [activeSection]);

useEffect(() => {
  if (activeSection === 'Complaints') {
    loadComplaints();
  }
}, [activeSection]); 

useEffect(() => {
  if (activeSection === 'Roadside Requests') {
    loadRoadsideRequests();
  }
}, [activeSection]); 

useEffect(() => {
  if (activeSection === 'Website Settings') {
    loadWebsiteSettings();
  }
}, [activeSection]);

  // Admin login.
  async function login(e: React.FormEvent) {
    e.preventDefault();

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password: pass,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Login failed.');
        return;
      }

      setAuthed(true);
      setPass('');

      await loadBookings();
      await loadServices();
    } catch {
      alert('Unable to connect to the server. Please try again.');
    }
  }

  // Admin logout.
  async function logout() {
    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Logout failed. Please try again.');
        return;
      }

      setAuthed(false);
      setEmail('');
      setPass('');
      setActiveSection('Dashboard');
      setRows([]);
    } catch (error) {
      console.error('Admin logout error:', error);
      alert('Unable to log out. Please try again.');
    }
  }

  // Update booking status in MySQL.
  async function changeBookingStatus(
    bookingId: string,
    status: BookingStatus
  ) {
    try {
      const response = await fetch('/api/admin/bookings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Unable to update booking status.');
        return;
      }

      await loadBookings();

      alert('Booking status updated successfully.');
    } catch (error) {
      console.error('Booking status update error:', error);
      alert('Unable to update booking status.');
    }
  }


// Reset the service form.
function resetServiceForm() {
  setServiceName('');
  setServiceDescription('');
  setServicePrice('');
  setEditingServiceId(null);
  setShowServiceForm(false);
}

// Add or edit a service.
async function saveService(e: React.FormEvent) {
  e.preventDefault();

  if (!serviceName.trim()) {
    alert('Please enter a service name.');
    return;
  }

  setServiceSaving(true);

  try {
    const response = await fetch('/api/admin/services', {
      method: editingServiceId ? 'PATCH' : 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: editingServiceId,
        name: serviceName.trim(),
        description: serviceDescription.trim(),
        estimatedPrice: servicePrice,
        isActive: 1,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || 'Unable to save service.');
      return;
    }

    alert(data.message || 'Service saved successfully.');

    resetServiceForm();
    await loadServices();
  } catch (error) {
    console.error('Saving service error:', error);
    alert('Unable to save service.');
  } finally {
    setServiceSaving(false);
  }
}

async function loadCustomers() {
  setCustomersLoading(true);
  setCustomersError('');

  try {
    const response = await fetch('/api/admin/customers');
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load customers.');
    }

    setCustomers(result.customers);
  } catch (error) {
    console.error('Customers loading error:', error);
    setCustomersError('Unable to load customers. Please try again.');
  } finally {
    setCustomersLoading(false);
  }
}

async function loadComplaints() {
  setComplaintsLoading(true);
  setComplaintsError('');

  try {
    const response = await fetch('/api/admin/complaints');
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Failed to load complaints.'
      );
    }

    setComplaints(result.complaints);
  } catch (error) {
    console.error('Complaints loading error:', error);
    setComplaintsError(
      'Unable to load complaints. Please try again.'
    );
  } finally {
    setComplaintsLoading(false);
  }
}

async function loadRoadsideRequests() {
  setRoadsideLoading(true);
  setRoadsideError('');

  try {
    const response = await fetch('/api/admin/roadside');
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Failed to load roadside requests.'
      );
    }

    setRoadsideRequests(result.requests || []);
  } catch (error) {
    console.error('Roadside requests loading error:', error);

    setRoadsideError(
      'Unable to load roadside requests. Please try again.'
    );
  } finally {
    setRoadsideLoading(false);
  }
}

async function loadWebsiteSettings() {
  setSettingsLoading(true);
  setSettingsError('');
  setSettingsMessage('');

  try {
    const response = await fetch('/api/admin/settings');
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to load settings');
    }

    setWebsiteSettings({
      ...defaultWebsiteSettings,
      ...data.settings,
    });
  } catch (error) {
    setSettingsError(
      error instanceof Error ? error.message : 'Something went wrong'
    );
  } finally {
    setSettingsLoading(false);
  }
}

async function saveWebsiteSettings() {
  setSettingsSaving(true);
  setSettingsError('');
  setSettingsMessage('');

  try {
    const response = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ settings: websiteSettings }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to save settings');
    }

    setSettingsMessage('Website settings saved successfully!');
  } catch (error) {
    setSettingsError(
      error instanceof Error ? error.message : 'Something went wrong'
    );
  } finally {
    setSettingsSaving(false);
  }
}

async function updateRoadsideStatus(
  requestId: string,
  status: string
) {
  setRoadsideUpdatingId(requestId);

  try {
    const response = await fetch(
      `/api/admin/roadside/${requestId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Failed to update roadside request.'
      );
    }

    await loadRoadsideRequests();

    alert('Roadside request status updated successfully.');
  } catch (error) {
    console.error('Roadside status update error:', error);
    alert('Unable to update roadside request status.');
  } finally {
    setRoadsideUpdatingId(null);
  }
}

async function updateComplaint(
  complaintId: string,
  status: string,
  adminResponse: string
) {
  setComplaintUpdatingId(complaintId);
  setComplaintActionMessage('');

  try {
    const response = await fetch(
      `/api/admin/complaints/${complaintId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
          adminResponse,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Failed to update complaint.'
      );
    }

    setComplaintActionMessage(
      'Complaint updated successfully!'
    );

    await loadComplaints();

  } catch (error) {
    console.error('Complaint update error:', error);

    setComplaintActionMessage(
      'Unable to update complaint. Please try again.'
    );
  } finally {
    setComplaintUpdatingId(null);
  }
}

async function loadCustomerDetails(customerId: string) {
  setCustomerDetailsLoading(true);
  setCustomerDetailsError('');
  setSelectedCustomer(null);

  try {
    const response = await fetch(
      `/api/admin/customers/${customerId}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || 'Unable to load customer details.'
      );
    }

    setSelectedCustomer(result);
  } catch (error) {
    console.error('Customer profile loading error:', error);

    setCustomerDetailsError(
      'Unable to load customer details. Please try again.'
    );
  } finally {
    setCustomerDetailsLoading(false);
  }
}

// Activate or deactivate a service.
async function toggleService(service: Service) {
  try {
    const response = await fetch('/api/admin/services', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: service.id,
        name: service.name,
        description: service.description,
        estimatedPrice: service.estimatedPrice,
        isActive: Boolean(service.isActive) ? 0 : 1,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || 'Unable to update service.');
      return;
    }

    await loadServices();
  } catch (error) {
    console.error('Changing service status error:', error);
    alert('Unable to update service status.');
  }
}

  // Search bookings.
  const filtered = useMemo(
    () =>
      rows.filter((b) =>
        JSON.stringify(b)
          .toLowerCase()
          .includes(q.toLowerCase())
      ),
    [rows, q]
  );

  // Dashboard statistics.
  const pending = rows.filter(
    (b) => b.status === 'REQUEST_RECEIVED'
  ).length;

  const inProgress = rows.filter(
    (b) => b.status === 'WORK_IN_PROGRESS'
  ).length;

  const completed = rows.filter(
    (b) => b.status === 'COMPLETED'
  ).length;

  // Show loading screen while checking authentication.
  if (checkingSession) {
    return (
      <section className="section">
        <div className="container max-w-md text-center">
          <h1 className="display text-3xl font-bold">
            Verifying admin session...
          </h1>

          <p className="text-gray-500 mt-3">
            Please wait while we securely check your login.
          </p>
        </div>
      </section>
    );
  }
  
  // Admin login screen.
  if (!authed) {
    return (
      <section className="section">
        <div className="container max-w-md">
          <div className="eyebrow">Demonstration admin</div>

          <h1 className="display text-4xl font-bold mt-2">
            Workshop dashboard
          </h1>

          <p className="text-sm text-gray-600 mt-3">
            Admin credentials are verified securely using the
            database.
          </p>

          <form
            className="card p-6 mt-6 grid gap-4"
            onSubmit={login}
          >
            <div>
              <label className="label">Email</label>

              <input
                className="field"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="label">Password</label>

              <input
                className="field"
                type="password"
                required
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
            </div>

            <button className="btn btn-primary">
              Sign in
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between bg-gray-950 text-white p-4">
        <div className="flex items-center gap-2">
          <Bike size={25} />
          <span className="font-bold">VEGH MOTORS</span>
        </div>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle admin navigation"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </div>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`${
            mobileMenu ? 'block' : 'hidden'
          } lg:block w-64 shrink-0 bg-gray-950 text-white p-5`}
        >
          <div className="hidden lg:flex items-center gap-3 mb-10">
            <Bike size={30} className="text-orange-400" />

            <div>
              <h2 className="font-bold tracking-wide">
                VEGH MOTORS
              </h2>

              <p className="text-xs text-gray-400">
                Admin Panel
              </p>
            </div>
          </div>

          <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">
            Management
          </p>

          <nav className="grid gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.label;

              return (
                <button
                  key={item.label}
                  onClick={() => {
                    setActiveSection(item.label);
                    setMobileMenu(false);
                  }}
                  className={`flex items-center gap-3 w-full text-left rounded-lg px-4 py-3 text-sm transition ${
                    active
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-gray-800 mt-8 pt-5 grid gap-3">
            <Link
              href="/"
              className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-gray-800 rounded-lg"
            >
              <Globe size={19} />
              View Customer Website
            </Link>

            <button
              onClick={logout}
              className="flex items-center gap-3 px-4 py-3 text-sm text-red-300 hover:bg-gray-800 rounded-lg"
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-5 md:p-8">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-sm text-gray-500">
                Vegh Motors / Admin
              </p>

              <h1 className="display text-3xl font-bold mt-1">
                {activeSection}
              </h1>
            </div>

            <div className="text-sm text-gray-600">
              Workshop Administration
            </div>
          </div>

          {/* Dashboard */}
          {activeSection === 'Dashboard' && (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { title: 'Total Bookings', value: rows.length },
                  { title: 'Pending Requests', value: pending },
                  { title: 'In Progress', value: inProgress },
                  { title: 'Completed', value: completed },
                ].map((item) => (
                  <div className="card p-5" key={item.title}>
                    <p className="text-sm text-gray-500">
                      {item.title}
                    </p>

                    <p className="display text-3xl font-bold mt-2">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="card p-6 mt-6">
  <div className="flex flex-wrap items-center justify-between gap-3">
    <h2 className="text-xl font-bold">Recent Bookings</h2>

    <button
      className="btn btn-primary"
      onClick={() => setActiveSection('Bookings')}
    >
      Manage Bookings
    </button>
  </div>

  <p className="text-sm text-gray-500 mt-3">
    {rows.length} booking record(s) currently available.
  </p>

  {rows.length === 0 ? (
    <p className="text-sm text-gray-500 mt-5">
      No bookings available yet.
    </p>
  ) : (
    <div className="overflow-x-auto mt-5">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b text-gray-500">
            <th className="py-3 pr-4">Reference</th>
            <th className="py-3 pr-4">Customer</th>
            <th className="py-3 pr-4">Motorcycle</th>
            <th className="py-3 pr-4">Service</th>
            <th className="py-3 pr-4">Status</th>
          </tr>
        </thead>

        <tbody>
          {rows.slice(0, 5).map((booking) => (
            <tr
              key={booking.id}
              className="border-b last:border-0"
            >
              <td className="py-3 pr-4 font-medium">
                {booking.referenceNumber}
              </td>

              <td className="py-3 pr-4">
                {booking.customerName}
              </td>

              <td className="py-3 pr-4">
                {booking.manufacturer} {booking.motorcycleModel}
              </td>

              <td className="py-3 pr-4">
                {booking.serviceType}
              </td>

              <td className="py-3 pr-4">
                {statusLabels[booking.status as BookingStatus] ?? booking.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>  
            </>
          )}

          {/* Bookings */}
          {activeSection === 'Bookings' && (
            <div className="card p-6">
              <h2 className="text-xl font-bold mb-4">
                Booking Management
              </h2>

              <input
                className="field"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, phone, registration, reference..."
              />

              <div className="table-wrap mt-5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="p-3">Reference</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Motorcycle</th>
                      <th className="p-3">Service</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Cost</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map((b) => (
                      <tr
                        key={b.id}
                        className="border-b last:border-0"
                      >
                        <td className="p-3 font-bold">
                          {b.referenceNumber}
                        </td>

                        <td className="p-3">
                          {b.customerName}
                          <br />

                          <span className="text-xs text-gray-500">
                            {b.customerPhone}
                          </span>
                          <br />

                          <span className="text-xs text-gray-500">
                            {b.customerEmail}
                          </span>
                        </td>

                        <td className="p-3">
                          {b.manufacturer}{' '}
                          {b.motorcycleModel}
                          <br />

                          <span className="text-xs text-gray-500">
                            {b.registrationNumber}
                          </span>
                        </td>

                        <td className="p-3">
                          {b.serviceType}
                        </td>

                        <td className="p-3">
                          <select
                            className="field min-w-[190px]"
                            value={b.status}
                            onChange={(e) =>
                              changeBookingStatus(
                                b.id,
                                e.target.value as BookingStatus
                              )
                            }
                          >
                            {statuses.map(([key, value]) => (
                              <option value={key} key={key}>
                                {value}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="p-3">
                          {b.estimatedCost !== null &&
                          b.estimatedCost !== undefined &&
                          Number.isFinite(Number(b.estimatedCost))
                            ? `₹${Number(b.estimatedCost).toLocaleString('en-IN')}`
                            : 'Not set'}
                        </td>
                      </tr>
                    ))}

                    {filtered.length === 0 && (
                      <tr>
                        <td
                          className="p-6 text-center text-gray-500"
                          colSpan={6}
                        >
                          No matching bookings.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <button
                className="btn btn-dark mt-5"
                onClick={() => exportCsv(filtered)}
              >
                Export CSV
              </button>
            </div>
          )}

{activeSection === 'Complaints' && (
  <div className="card p-6">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl font-bold">
          Complaints Management
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          View and manage customer complaints.
        </p>
      </div>
    </div>

    {complaintsLoading && (
  <p className="text-center text-gray-500 py-8">
    Loading complaints...
  </p>
)}

{complaintsError && (
  <div className="p-4 rounded-xl bg-red-50 text-red-600">
    {complaintsError}
  </div>
)}

{!complaintsLoading && !complaintsError && (
  <>
    <div className="grid sm:grid-cols-3 gap-4 mb-6">
      <div className="bg-gray-50 rounded-xl p-4">
        <p className="text-sm text-gray-500">Total Complaints</p>
        <p className="text-2xl font-bold">{complaints.length}</p>
      </div>

      <div className="bg-orange-50 rounded-xl p-4">
        <p className="text-sm text-gray-500">Open Complaints</p>
        <p className="text-2xl font-bold text-orange-600">
          {complaints.filter((c) => c.status === 'OPEN').length}
        </p>
      </div>

      <div className="bg-green-50 rounded-xl p-4">
        <p className="text-sm text-gray-500">Resolved Complaints</p>
        <p className="text-2xl font-bold text-green-600">
          {complaints.filter((c) => c.status === 'RESOLVED').length}
        </p>
      </div>
    </div>

    {complaints.length === 0 ? (
      <div className="text-center py-12 border rounded-xl">
        <MessageSquare
          size={36}
          className="mx-auto text-gray-400 mb-3"
        />
        <h3 className="font-semibold">No Complaints Yet</h3>
        <p className="text-sm text-gray-500 mt-1">
          Customer complaints will appear here when submitted.
        </p>
      </div>
    ) : (
      <div className="space-y-4">
        {complaints.map((complaint) => (
  <div
    key={complaint.id}
    className="border rounded-xl p-5"
  >
    <div className="flex flex-wrap justify-between gap-3">
      <h3 className="font-bold">{complaint.subject}</h3>

      <span className="text-sm font-semibold text-orange-600">
        {complaint.status.replaceAll('_', ' ')}
      </span>
    </div>

    <div className="mt-3 space-y-1 text-sm text-gray-500">
      <p>Customer: {complaint.customerName}</p>
      <p>Email: {complaint.customerEmail}</p>
      <p>Phone: {complaint.customerPhone}</p>
      <p>
        Submitted: {new Date(complaint.createdAt).toLocaleDateString('en-IN')}
      </p>
    </div>

    <p className="text-sm mt-4">
      {complaint.description}
    </p>

    <div className="border-t mt-5 pt-5 space-y-4">
      <div>
        <label className="block text-sm font-semibold mb-2">
          Update Complaint Status
        </label>

        <select
          className="input w-full"
          value={
            complaintStatuses[complaint.id] ?? complaint.status
          }
          onChange={(e) =>
            setComplaintStatuses((prev) => ({
              ...prev,
              [complaint.id]: e.target.value,
            }))
          }
        >
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-2">
          Admin Response
        </label>

        <textarea
          className="input w-full min-h-24"
          placeholder="Write a response to the customer..."
          value={
            complaintResponses[complaint.id] ??
            complaint.adminResponse ??
            ''
          }
          onChange={(e) =>
            setComplaintResponses((prev) => ({
              ...prev,
              [complaint.id]: e.target.value,
            }))
          }
        />
      </div>

      <button
        className="btn btn-primary"
        disabled={complaintUpdatingId === complaint.id}
        onClick={() =>
          updateComplaint(
            complaint.id,
            complaintStatuses[complaint.id] ?? complaint.status,
            complaintResponses[complaint.id] ??
              complaint.adminResponse ??
              ''
          )
        }
      >
        {complaintUpdatingId === complaint.id
          ? 'Saving...'
          : 'Save Changes'}
      </button>
    </div>
  </div>
))}
      </div>
    )}
  </>
)} 
  </div>
)}

{/* Roadside Requests Management */}
{activeSection === 'Roadside Requests' && (
  <div className="card p-6">
    <div className="mb-6">
      <h2 className="text-xl font-bold">
        Roadside Assistance Management
      </h2>

      <p className="text-sm text-gray-500 mt-1">
        View and manage all customer roadside assistance requests.
      </p>
    </div>

    {roadsideLoading && (
      <p className="text-center text-gray-500 py-8">
        Loading roadside requests...
      </p>
    )}

    {roadsideError && (
      <div className="p-4 rounded-xl bg-red-50 text-red-600">
        {roadsideError}

        <button
          className="underline ml-2"
          onClick={loadRoadsideRequests}
        >
          Retry
        </button>
      </div>
    )}

    {!roadsideLoading && !roadsideError && (
      <>
        {/* Summary */}
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">
              Total Standalone Requests
            </p>
            <p className="text-2xl font-bold">
              {roadsideRequests.length}
            </p>
          </div>

          <div className="bg-orange-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">
              Pending Standalone Requests
            </p>
            <p className="text-2xl font-bold text-orange-600">
              {roadsideRequests.filter(
                (r) => r.status === 'REQUEST_RECEIVED'
              ).length}
            </p>
          </div>

          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">
              Completed Standalone Requests
            </p>
            <p className="text-2xl font-bold text-green-600">
              {roadsideRequests.filter(
                (r) => r.status === 'COMPLETED'
              ).length}
            </p>
          </div>
        </div>

        {/* Standalone Requests */}
        <h3 className="text-lg font-bold mb-4">
          Standalone Roadside Requests
        </h3>

        {roadsideRequests.length === 0 ? (
          <div className="text-center py-10 border rounded-xl">
            <LifeBuoy
              size={36}
              className="mx-auto text-gray-400 mb-3"
            />

            <h4 className="font-semibold">
              No Standalone Requests Yet
            </h4>

            <p className="text-sm text-gray-500 mt-1">
              Requests submitted through the Roadside Assistance page will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {roadsideRequests.map((request) => (
              <div
                key={request.id}
                className="border rounded-xl p-5"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h4 className="font-bold">
                      {request.customerName}
                    </h4>

                    <p className="text-xs text-gray-500 mt-1">
                      Request ID: {request.id}
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-orange-600">
                    {request.status.replaceAll('_', ' ')}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 mt-4 text-sm text-gray-600">
                  <p>
                    <strong>Email:</strong> {request.customerEmail}
                  </p>

                  <p>
                    <strong>Contact:</strong> {request.contactPhone}
                  </p>

                  <p>
                    <strong>Motorcycle:</strong>{' '}
                    {request.motorcycleManufacturer
                      ? `${request.motorcycleManufacturer} ${request.motorcycleModel}`
                      : 'Not specified'}
                  </p>

                  <p>
                    <strong>Registration:</strong>{' '}
                    {request.registrationNumber || 'Not provided'}
                  </p>

                  <p className="sm:col-span-2">
                    <strong>Location:</strong> {request.location}
                  </p>

                  <p className="sm:col-span-2">
                    <strong>Issue Description:</strong>{' '}
                    {request.issueDescription}
                  </p>

                  <p>
                    <strong>Submitted:</strong>{' '}
                    {new Date(request.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="border-t mt-5 pt-4">
                  <label className="block text-sm font-semibold mb-2">
                    Update Request Status
                  </label>

                  <select
                    className="field w-full sm:max-w-xs"
                    value={request.status}
                    disabled={roadsideUpdatingId === request.id}
                    onChange={(e) =>
                      updateRoadsideStatus(
                        request.id,
                        e.target.value
                      )
                    }
                  >
                    <option value="REQUEST_RECEIVED">
                      Request Received
                    </option>

                    <option value="ASSIGNED">
                      Assigned
                    </option>

                    <option value="IN_PROGRESS">
                      In Progress
                    </option>

                    <option value="COMPLETED">
                      Completed
                    </option>

                    <option value="CANCELLED">
                      Cancelled
                    </option>
                  </select>

                  {roadsideUpdatingId === request.id && (
                    <p className="text-xs text-gray-500 mt-2">
                      Updating status...
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Service Booking Requests */}
        <div className="border-t mt-8 pt-6">
          <h3 className="text-lg font-bold mb-2">
            Roadside Assistance from Service Bookings
          </h3>

          <p className="text-sm text-gray-500 mb-4">
            Customers who selected roadside assistance while booking a motorcycle service.
          </p>

          {rows.filter(
            (booking) => Boolean(booking.roadsideAssistanceRequired)
          ).length === 0 ? (
            <p className="text-sm text-gray-500 border rounded-xl p-6 text-center">
              No service bookings currently require roadside assistance.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3 pr-4">Reference</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Motorcycle</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3 pr-4">Booking Status</th>
                  </tr>
                </thead>

                <tbody>
                  {rows
                    .filter(
                      (booking) =>
                        Boolean(booking.roadsideAssistanceRequired)
                    )
                    .map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b last:border-0"
                      >
                        <td className="py-3 pr-4 font-semibold">
                          {booking.referenceNumber}
                        </td>

                        <td className="py-3 pr-4">
                          {booking.customerName}
                        </td>

                        <td className="py-3 pr-4">
                          {booking.manufacturer}{' '}
                          {booking.motorcycleModel}
                        </td>

                        <td className="py-3 pr-4">
                          {booking.customerPhone}
                        </td>

                        <td className="py-3 pr-4">
                          {statusLabels[booking.status as BookingStatus] ?? booking.status}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </>
    )}
  </div>
)}

          {/* Sections to implement in upcoming steps */}
          
{/* Services Management */}
{activeSection === 'Services' && (
  <div className="card p-6">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl font-bold">
          Motorcycle Service Management
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Add, edit and manage the services offered by Vegh Motors.
        </p>
      </div>

      <button
        className="btn btn-primary"
        onClick={() => {
          if (showServiceForm) {
            resetServiceForm();
          } else {
            setEditingServiceId(null);
            setServiceName('');
            setServiceDescription('');
            setServicePrice('');
            setShowServiceForm(true);
          }
        }} 
      >
        {showServiceForm ? 'Cancel' : '+ Add Service'}
      </button>
    </div>

    {/* Add/Edit Service Form */}
    {showServiceForm && (
      <form
        onSubmit={saveService}
        className="border rounded-xl p-5 mb-6 grid gap-4"
      >
        <h3 className="font-bold text-lg">
          {editingServiceId ? 'Edit Service' : 'Add New Service'}
        </h3>

        <div>
          <label className="label">Service Name</label>
          <input
            className="field"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            placeholder="Enter service name"
            required
          />
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            className="field min-h-24"
            value={serviceDescription}
            onChange={(e) => setServiceDescription(e.target.value)}
            placeholder="Describe the motorcycle service"
          />
        </div>

        <div>
          <label className="label">
            Estimated Price (₹)
          </label>
          <input
            className="field"
            type="number"
            min="0"
            step="0.01"
            value={servicePrice}
            onChange={(e) => setServicePrice(e.target.value)}
            placeholder="Leave empty if not confirmed"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={serviceSaving}
        >
          {serviceSaving
            ? 'Saving...'
            : editingServiceId
              ? 'Update Service'
              : 'Add Service'}
        </button>
      </form>
    )}

    {/* Service List */}
    {serviceLoading ? (
      <p className="text-gray-500 py-6 text-center">
        Loading services...
      </p>
    ) : services.length === 0 ? (
      <p className="text-gray-500 py-6 text-center">
        No services found.
      </p>
    ) : (
      <div className="grid gap-4">
        {services.map((service) => (
          <div
            key={service.id}
            className="border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-lg">
                  {service.name}
                </h3>

                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    Boolean(service.isActive)
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {Boolean(service.isActive) ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="text-sm text-gray-500 mt-2">
                {service.description || 'No description provided.'}
              </p>

              <p className="text-sm font-semibold mt-2">
                Estimated Price:{' '}
                {service.estimatedPrice !== null &&
                service.estimatedPrice !== undefined
                  ? `₹${Number(service.estimatedPrice).toLocaleString('en-IN')}`
                  : 'Not set'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                className="btn btn-dark"
                onClick={() => {
                  setEditingServiceId(service.id);
                  setServiceName(service.name);
                  setServiceDescription(service.description || '');
                  setServicePrice(
                    service.estimatedPrice !== null &&
                    service.estimatedPrice !== undefined
                      ? String(service.estimatedPrice)
                      : ''
                  );
                  setShowServiceForm(true);
                }}
              >
                Edit
              </button>

              <button
                className="btn"
                onClick={() => toggleService(service)}
              >
                {Boolean(service.isActive)
                  ? 'Deactivate'
                  : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}

{/* Customers Management */}
{activeSection === 'Customers' && (
  <div className="card p-6">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl font-bold">
          Customer Management
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          View and manage registered customers.
        </p>
      </div>

      <div className="bg-orange-50 rounded-xl px-4 py-3">
        <p className="text-sm text-gray-500">
          Total Customers
        </p>
        <p className="text-2xl font-bold text-orange-600">
          {customers.length}
        </p>
      </div>
    </div>

    {/* Customer Search */}
    <input
      className="field"
      value={customerSearch}
      onChange={(e) => setCustomerSearch(e.target.value)}
      placeholder="Search by name, email or phone..."
    />

    {/* Customer Profile */}
{customerDetailsLoading && (
  <p className="text-center text-gray-500 py-6">
    Loading customer profile...
  </p>
)}

{customerDetailsError && (
  <div className="p-4 mt-4 rounded-xl bg-red-50 text-red-600">
    {customerDetailsError}
  </div>
)}

{selectedCustomer && (
  <div className="border rounded-xl p-5 mt-5">
    <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
      <div>
        <h3 className="text-xl font-bold">
          Customer Profile
        </h3>
        <p className="text-sm text-gray-500">
          Complete customer and service information
        </p>
      </div>

      <button
        className="btn btn-dark"
        onClick={() => {
          setSelectedCustomer(null);
          setCustomerDetailsError('');
        }}
      >
        Back to Customers
      </button>
    </div>

    {/* Personal Information */}
    <div className="bg-gray-50 rounded-xl p-4 mb-5">
      <h4 className="font-bold mb-3">Personal Information</h4>

      <div className="grid sm:grid-cols-2 gap-3 text-sm">
        <p><strong>Name:</strong> {selectedCustomer.customer.fullName}</p>
        <p><strong>Email:</strong> {selectedCustomer.customer.email}</p>
        <p><strong>Phone:</strong> {selectedCustomer.customer.phone}</p>
        <p><strong>Preferred Contact:</strong> {selectedCustomer.customer.preferredContact}</p>
      </div>
    </div>

    {/* Registered Motorcycles */}
    <h4 className="font-bold mb-3">Registered Motorcycles</h4>

    <div className="grid md:grid-cols-2 gap-4 mb-6">
      {selectedCustomer.motorcycles.map((motorcycle: any) => (
        <div key={motorcycle.id} className="border rounded-xl p-4">
          <h5 className="font-bold">
            {motorcycle.manufacturer} {motorcycle.model}
          </h5>
          <p className="text-sm text-gray-500 mt-2">
            Registration: {motorcycle.registrationNumber}
          </p>
          <p className="text-sm text-gray-500">
            Year: {motorcycle.manufactureYear}
          </p>
          <p className="text-sm text-gray-500">
            Fuel: {motorcycle.fuelType}
          </p>
          <p className="text-sm text-gray-500">
            Odometer: {motorcycle.odometer} km
          </p>
        </div>
      ))}

      {selectedCustomer.motorcycles.length === 0 && (
        <p className="text-sm text-gray-500">
          No motorcycles registered.
        </p>
      )}
    </div>

    {/* Booking History */}
    <h4 className="font-bold mb-3">Booking History</h4>

    <div className="space-y-3">
      {selectedCustomer.bookings.map((booking: any) => (
        <div key={booking.id} className="border rounded-xl p-4">
          <div className="flex flex-wrap justify-between gap-2">
            <strong>{booking.referenceNumber}</strong>
            <span className="text-sm font-semibold text-orange-600">
              {booking.status.replaceAll('_', ' ')}
            </span>
          </div>

          <p className="text-sm mt-2">
            {booking.manufacturer} {booking.motorcycleModel}
          </p>

          <p className="text-sm text-gray-500">
            Service: {booking.serviceType}
          </p>

          <p className="text-sm text-gray-500">
            Date: {new Date(booking.preferredDate).toLocaleDateString('en-IN')}
          </p>

          <p className="text-sm text-gray-500">
            Time: {booking.preferredTime}
          </p>

          <p className="text-sm text-gray-500 mt-2">
            Issue: {booking.issueDescription}
          </p>

          <p className="text-sm mt-2">
            Estimated Cost: {booking.estimatedCost != null
              ? `₹${Number(booking.estimatedCost).toLocaleString('en-IN')}`
              : 'Not set'}
          </p>
        </div>
      ))}

      {selectedCustomer.bookings.length === 0 && (
        <p className="text-sm text-gray-500">
          No booking history available.
        </p>
      )}
    </div>
  </div>
)}

    {/* Loading */}
    {customersLoading && (
      <p className="text-center text-gray-500 py-8">
        Loading customers...
      </p>
    )}

    {/* Error */}
    {!customersLoading && customersError && (
      <div className="text-center py-8">
        <p className="text-red-600 mb-3">
          {customersError}
        </p>

        <button
          className="btn btn-primary"
          onClick={loadCustomers}
        >
          Retry
        </button>
      </div>
    )}

    {/* Customer Table */}
    {!customersLoading && !customersError && (
      <div className="table-wrap mt-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="p-3">Customer</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Preferred Contact</th>
              <th className="p-3">Registered On</th>
              <th className="p-3">Bookings</th>
            </tr>
          </thead>

          <tbody>
            {customers
              .filter((customer) => {
                const search = customerSearch.toLowerCase().trim();

                return (
                  customer.fullName?.toLowerCase().includes(search) ||
                  customer.email?.toLowerCase().includes(search) ||
                  customer.phone?.toLowerCase().includes(search)
                );
              })
              .map((customer) => (
                <tr
                  key={customer.id}
                  className="border-b last:border-0"
                >
                  <td className="p-3">
                  <button
    type="button"
    onClick={() => loadCustomerDetails(customer.id)}
    className="font-semibold text-left text-orange-600 hover:text-orange-700 hover:underline"
  >
    {customer.fullName}
  </button>

  <p className="text-xs text-gray-500 mt-1">
    {customer.email}
  </p>
</td>

                  <td className="p-3">
                    {customer.phone || 'Not provided'}
                  </td>

                  <td className="p-3">
                    {customer.preferredContact || 'Not specified'}
                  </td>

                  <td className="p-3">
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString('en-IN')
                      : 'N/A'}
                  </td>

                  <td className="p-3">
                    <span className="inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-full bg-orange-50 text-orange-600 font-bold">
                      {customer.totalBookings}
                    </span>
                  </td>
                </tr>
              ))}

            {customers.filter((customer) => {
              const search = customerSearch.toLowerCase().trim();

              return (
                customer.fullName?.toLowerCase().includes(search) ||
                customer.email?.toLowerCase().includes(search) ||
                customer.phone?.toLowerCase().includes(search)
              );
            }).length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-gray-500"
                >
                  {customerSearch
                    ? 'No customers match your search.'
                    : 'No customers registered yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    )}
  </div>
)}

{/* Other sections to implement later */}

{activeSection === 'Website Settings' && (
  <div className="space-y-6">

    <div>
      <h2 className="text-2xl font-bold">Website Settings</h2>
      <p className="text-gray-500 mt-1">
        Manage your workshop information displayed on the website.
      </p>
    </div>

    {settingsLoading ? (
      <div className="card p-8 text-center">
        Loading website settings...
      </div>
    ) : (
      <>
        <div className="card p-6 space-y-5">
          <h3 className="text-lg font-bold">Business Information</h3>

          <div>
            <label className="block text-sm font-medium mb-2">Workshop Name</label>
            <input
              className="input w-full"
              value={websiteSettings.name}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                name: e.target.value,
              })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tagline</label>
            <input
              className="input w-full"
              value={websiteSettings.tagline}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                tagline: e.target.value,
              })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Address</label>
            <textarea
              className="input w-full"
              rows={3}
              value={websiteSettings.address}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                address: e.target.value,
              })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Landmark</label>
            <input
              className="input w-full"
              value={websiteSettings.landmark}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                landmark: e.target.value,
              })}
            />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="text-lg font-bold">Contact Information</h3>

          <div>
            <label className="block text-sm font-medium mb-2">Phone Number</label>
            <input
              className="input w-full"
              value={websiteSettings.phone}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                phone: e.target.value,
              })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">WhatsApp Number</label>
            <input
              className="input w-full"
              value={websiteSettings.whatsapp}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                whatsapp: e.target.value,
              })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email Address</label>
            <input
              type="email"
              className="input w-full"
              value={websiteSettings.email}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                email: e.target.value,
              })}
            />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="text-lg font-bold">Working Hours</h3>

          <div>
            <label className="block text-sm font-medium mb-2">Business Hours</label>
            <textarea
              className="input w-full"
              rows={3}
              value={websiteSettings.hours}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                hours: e.target.value,
              })}
            />
          </div>
        </div>

        <div className="card p-6 space-y-5">
          <h3 className="text-lg font-bold">Location Settings</h3>

          <div>
            <label className="block text-sm font-medium mb-2">Google Maps Search Location</label>
            <input
              className="input w-full"
              value={websiteSettings.mapQuery}
              onChange={(e) => setWebsiteSettings({
                ...websiteSettings,
                mapQuery: e.target.value,
              })}
            />
          </div>
        </div>

        {settingsError && (
          <p className="text-red-600 text-sm">{settingsError}</p>
        )}

        {settingsMessage && (
          <p className="text-green-600 text-sm">{settingsMessage}</p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={saveWebsiteSettings}
            disabled={settingsSaving}
            className="btn-primary px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {settingsSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </>
    )}
  </div>
)}

{!['Dashboard', 'Bookings', 'Services', 'Customers', 'Complaints', 'Roadside Requests', 'Website Settings'].includes(activeSection) && (
  <div className="card p-8 text-center">
    <div className="flex justify-center mb-4">
      <Settings size={36} className="text-orange-500" />
    </div>

    <h2 className="text-xl font-bold">{activeSection}</h2>

    <p className="text-gray-500 mt-3">
      This management section will be implemented
      in the upcoming development steps.
    </p>
  </div>
)}


        </main>
      </div>
    </div>
  );
}

// Export bookings as CSV.
function exportCsv(rows: any[]) {
  const headers = [
    'reference',
    'name',
    'phone',
    'registration',
    'service',
    'date',
    'status',
  ];

  const lines = [
    headers.join(','),
    ...rows.map((b) =>
      [
        b.referenceNumber,
        b.customerName,
        b.customerPhone,
        b.registrationNumber,
        b.serviceType,
        b.preferredDate,
        b.status,
      ]
        .map((x: any) =>
          `"${String(x ?? '').replaceAll('"', '""')}"`
        )
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], {
    type: 'text/csv',
  });

  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'vegh-motors-bookings.csv';
  a.click();

  URL.revokeObjectURL(a.href);
}
