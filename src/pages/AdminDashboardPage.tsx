import { Lock, LogOut, Mail, MessageCircle, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { buildWhatsAppEnquiryUrl } from '../data/catalog';

type EnquiryStatus = 'new' | 'in_review' | 'quoted' | 'closed';

interface EnquiryRecord {
  id: string;
  referenceCode: string;
  type: string;
  customerName: string;
  companyName: string;
  email: string;
  whatsapp: string;
  enquiryCategory: string;
  items: { productId: string; productName: string; quantityKg: string }[];
  deliveryLocation: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  emailDispatched: boolean;
  createdAt: string;
  updatedAt: string;
}

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  quoted: 'Quoted',
  closed: 'Closed',
};

export function AdminDashboardPage() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);

  // Token held strictly in React state memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const loadAuthStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status');
      const data = await res.json();
      setConfigured(Boolean(data.configured));
      setEnvPasscodeActive(Boolean(data.envPasscodeActive));
      setSmtpConfigured(Boolean(data.smtpConfigured));
    } catch {
      setAuthError('Unable to check backend configuration status.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuthStatus();
  }, [loadAuthStatus]);

  const fetchEnquiries = useCallback(
    async (authToken: string) => {
      setListLoading(true);
      setListError('');
      try {
        const params = new URLSearchParams();
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (searchQuery.trim()) params.set('search', searchQuery.trim());

        const res = await fetch(`/api/admin/enquiries?${params.toString()}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          setAuthError('Session expired. Please sign in again.');
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setListError(data.error || 'Failed to load enquiries.');
          return;
        }
        setEnquiries(data.enquiries || []);
        const draftMap: Record<string, string> = {};
        for (const item of data.enquiries || []) {
          draftMap[item.id] = item.internalNotes || '';
        }
        setNotesDraft(draftMap);
      } catch {
        setListError('Unable to reach the server.');
      } finally {
        setListLoading(false);
      }
    },
    [statusFilter, searchQuery],
  );

  useEffect(() => {
    if (token) {
      fetchEnquiries(token);
    }
  }, [token, fetchEnquiries]);

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.length < 8) {
      setAuthError('Please choose a passcode with at least 8 characters.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not save passcode.');
        return;
      }
      setConfigured(true);
      setToken(data.token);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid passcode.');
        return;
      }
      setToken(data.token);
      setPasscodeInput('');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleUpdate = async (id: string, patch: { status?: EnquiryStatus; internalNotes?: string }) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = await res.json();
      if (res.ok && data.enquiry) {
        setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      }
    } catch {
      setListError('Failed to save update.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setEnquiries((prev) => prev.filter((e) => e.id !== id));
      }
    } catch {
      setListError('Failed to delete enquiry.');
    }
  };

  if (statusLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-transparent">
        <p className="text-sm text-[#132A1E] font-medium">Loading Enquiry Desk...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="bg-transparent min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white border border-[#DFD8CB] rounded-2xl p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-[#EFEAE0] flex items-center justify-center text-[#132A1E]">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[#132A1E]">
              {configured ? 'Enquiry Management Desk' : 'Claim Admin Access'}
            </h1>
            <p className="text-sm text-[#48564E]">
              {configured
                ? 'Sign in with your administrator passcode to view and manage incoming wholesale and contact enquiries.'
                : 'No administrator passcode is set yet. Create your initial admin passcode below to protect your enquiry dashboard.'}
            </p>
          </div>

          {!configured ? (
            <form onSubmit={handleBootstrap} className="space-y-4">
              <div>
                <label htmlFor="admin-new-pass" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Create Admin Passcode (min 8 characters)
                </label>
                <input
                  id="admin-new-pass"
                  type="password"
                  required
                  minLength={8}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-confirm-pass" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Confirm Passcode
                </label>
                <input
                  id="admin-confirm-pass"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasscodeInput}
                  onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] disabled:opacity-60 transition-colors min-h-[44px]"
              >
                {authSubmitting ? 'Setting Up...' : 'Claim Admin Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Admin Passcode {envPasscodeActive ? '(Configured via Environment Secret)' : ''}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] disabled:opacity-60 transition-colors min-h-[44px]"
              >
                {authSubmitting ? 'Verifying...' : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const countNew = enquiries.filter((e) => e.status === 'new').length;
  const countReview = enquiries.filter((e) => e.status === 'in_review').length;
  const countQuoted = enquiries.filter((e) => e.status === 'quoted').length;

  return (
    <div className="bg-transparent min-h-screen py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DFD8CB] pb-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#B58E46]">
              Trade Operations
            </p>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#132A1E]">
              Enquiry Management Dashboard
            </h1>
            <p className="text-xs text-[#48564E] mt-1">
              {smtpConfigured
                ? 'Email notifications via SMTP are active alongside persistent enquiry storage.'
                : 'Enquiries are saved directly to the backend store. Configure SMTP_* environment variables to also trigger automated emails.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => fetchEnquiries(token)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DFD8CB] bg-white text-xs font-semibold text-[#132A1E] hover:bg-[#EFEAE0] min-h-[40px]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setToken(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-xs font-semibold hover:bg-[#1E3D2B] min-h-[40px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-white border border-[#DFD8CB]">
            <p className="text-xs text-[#48564E]">Visible Enquiries</p>
            <p className="font-serif text-3xl font-semibold text-[#132A1E] tabular-nums mt-1">
              {enquiries.length}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border border-[#DFD8CB]">
            <p className="text-xs text-[#48564E]">New</p>
            <p className="font-serif text-3xl font-semibold text-[#132A1E] tabular-nums mt-1">
              {countNew}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border border-[#DFD8CB]">
            <p className="text-xs text-[#48564E]">In Review</p>
            <p className="font-serif text-3xl font-semibold text-[#132A1E] tabular-nums mt-1">
              {countReview}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border border-[#DFD8CB]">
            <p className="text-xs text-[#48564E]">Quoted</p>
            <p className="font-serif text-3xl font-semibold text-[#132A1E] tabular-nums mt-1">
              {countQuoted}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'new', 'in_review', 'quoted', 'closed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors min-h-[38px] ${
                  statusFilter === status
                    ? 'bg-[#132A1E] text-[#F9F7F2]'
                    : 'bg-[#EFEAE0] text-[#132A1E] hover:bg-[#E3DCCF]'
                }`}
              >
                {status === 'all' ? 'All' : STATUS_LABELS[status]}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-[#48564E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference, buyer, product..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-[#DFD8CB] text-sm focus:border-[#132A1E] focus:outline-none min-h-[40px]"
            />
          </div>
        </div>

        {listError && (
          <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {listError}
          </p>
        )}

        {listLoading ? (
          <div className="p-10 text-center bg-white border border-[#DFD8CB] rounded-2xl text-sm text-[#48564E]">
            Loading enquiries...
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-12 text-center bg-white border border-[#DFD8CB] rounded-2xl space-y-2">
            <p className="font-serif text-2xl font-semibold text-[#132A1E]">
              No Enquiries Found
            </p>
            <p className="text-sm text-[#48564E]">
              Submissions from the product price modal, wholesale form, bulk builder, or contact form will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enquiry) => (
              <article
                key={enquiry.id}
                className="bg-white border border-[#DFD8CB] rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#EFEAE0] pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#48564E]">
                      <span className="font-mono tabular-nums font-semibold text-[#132A1E]">
                        {enquiry.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{enquiry.enquiryCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(enquiry.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
                      {enquiry.customerName}
                      {enquiry.companyName ? ` — ${enquiry.companyName}` : ''}
                    </h2>
                    <p className="text-xs text-[#48564E]">
                      {enquiry.email} <span aria-hidden="true">·</span> WhatsApp: {enquiry.whatsapp}
                      {enquiry.deliveryLocation ? ` · Delivery: ${enquiry.deliveryLocation}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="sr-only" htmlFor={`status-${enquiry.id}`}>
                      Enquiry Status
                    </label>
                    <select
                      id={`status-${enquiry.id}`}
                      value={enquiry.status}
                      onChange={(e) =>
                        handleUpdate(enquiry.id, { status: e.target.value as EnquiryStatus })
                      }
                      className="px-3 py-2 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-xs font-semibold text-[#132A1E] focus:outline-none"
                    >
                      {(['new', 'in_review', 'quoted', 'closed'] as EnquiryStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>

                    <a
                      href={buildWhatsAppEnquiryUrl(
                        `Hello ${enquiry.customerName}, regarding your Amrut Sanjivani Naturals enquiry (${enquiry.referenceCode}):`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DFD8CB] text-xs font-semibold text-[#132A1E] hover:bg-[#EFEAE0]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`mailto:${enquiry.email}?subject=Quotation%20${enquiry.referenceCode}%20-%20Amrut%20Sanjivani%20Naturals`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DFD8CB] text-xs font-semibold text-[#132A1E] hover:bg-[#EFEAE0]"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDelete(enquiry.id)}
                      aria-label={`Delete enquiry ${enquiry.referenceCode}`}
                      className="p-2 rounded-lg border border-[#DFD8CB] text-[#48564E] hover:text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {enquiry.items.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#132A1E]">Requested Ingredients</p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {enquiry.items.map((item, idx) => (
                        <li
                          key={`${item.productId}-${idx}`}
                          className="px-3 py-2 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] flex items-center justify-between text-xs"
                        >
                          <span className="font-medium text-[#132A1E]">{item.productName}</span>
                          <span className="font-mono tabular-nums text-[#48564E]">
                            {item.quantityKg}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {enquiry.message && (
                  <div className="text-sm text-[#48564E] bg-[#F9F7F2] rounded-lg p-3.5 border border-[#EFEAE0]">
                    <span className="text-xs font-semibold text-[#132A1E] block mb-1">
                      Buyer Note
                    </span>
                    {enquiry.message}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    type="text"
                    value={notesDraft[enquiry.id] ?? ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [enquiry.id]: e.target.value }))
                    }
                    placeholder="Add internal quotation or follow-up note..."
                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-xs text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdate(enquiry.id, { internalNotes: notesDraft[enquiry.id] ?? '' })
                    }
                    className="px-4 py-2 rounded-lg bg-[#EFEAE0] text-xs font-semibold text-[#132A1E] hover:bg-[#E3DCCF] transition-colors shrink-0"
                  >
                    Save Note
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
