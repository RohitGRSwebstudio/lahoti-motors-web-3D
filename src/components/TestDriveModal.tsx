import { FormEvent, useEffect, useState } from 'react';
import { X, CheckCircle2, Calendar, MapPin } from 'lucide-react';
import { ARENA_MODELS, DEALERSHIP_INFO } from '../data/arenaCatalog';
import { isValidIndianPhone } from '../utils/format';
import { getTestDriveBookings, saveTestDriveBooking, TestDriveBooking } from '../utils/storage';

interface Props {
  initialModel?: string;
  onClose: () => void;
}

const TIME_SLOTS = [
  '10:00 AM – 11:30 AM',
  '12:00 PM – 1:30 PM',
  '3:00 PM – 4:30 PM',
  '5:00 PM – 6:30 PM',
];

export function TestDriveModal({ initialModel, onClose }: Props) {
  const [modelName, setModelName] = useState(initialModel || ARENA_MODELS[0].name);
  const [locality, setLocality] = useState(DEALERSHIP_INFO.localities[0]);
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<TestDriveBooking | null>(null);
  const [recentBookings, setRecentBookings] = useState<TestDriveBooking[]>([]);

  useEffect(() => {
    setRecentBookings(getTestDriveBookings());
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setError('');
    const record: TestDriveBooking = {
      id: `TD-${Date.now().toString().slice(-5)}`,
      modelName,
      locality,
      date,
      slot,
      customerName: customerName.trim(),
      phone: phone.trim(),
      createdAt: new Date().toLocaleDateString('en-IN'),
    };
    const next = saveTestDriveBooking(record);
    setRecentBookings(next);
    setConfirmed(record);
  };

  return (
    <div
      className="no-print animate-backdrop-fade fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#050608]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Book Doorstep Test Drive"
    >
      <div className="animate-modal-spring relative w-full max-w-[540px] border border-white/15 bg-[#0B0D11] p-7 text-[#F9F8F6] shadow-2xl sm:p-9">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#F9F8F6] transition-colors hover:border-[#C5A47E] hover:text-[#C5A47E]"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">BIDAR · GULBARGA · YADGIR</p>
        <h2 className="font-display mt-2 text-[26px] font-bold tracking-[-0.025em] text-[#F9F8F6]">
          Book a Doorstep Test Drive
        </h2>

        {confirmed ? (
          <div className="mt-7 border border-[#C5A47E]/40 bg-[#12151C] p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A47E]" />
              <div>
                <p className="font-display text-[17px] font-semibold text-[#F9F8F6]">
                  Test Drive Requested ({confirmed.id})
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/70">
                  Our specialist will bring the <strong className="text-white">{confirmed.modelName}</strong> to{' '}
                  <strong className="text-white">{confirmed.locality}</strong> on <strong className="text-white">{confirmed.date}</strong> ({confirmed.slot}).
                  We will confirm at <strong className="text-white">{confirmed.phone}</strong>.
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onClose}
                className="bg-[#F9F8F6] px-5 py-2.5 text-[13px] font-semibold text-[#0B0D11]"
              >
                Return to Showroom
              </button>
              <a
                href={`https://wa.me/${DEALERSHIP_INFO.whatsappNumber}?text=${encodeURIComponent(
                  `Hi Lahoti Motors, I booked a doorstep test drive (${confirmed.id}) for ${confirmed.modelName} at ${confirmed.locality} on ${confirmed.date} (${confirmed.slot}). Name: ${confirmed.customerName}, Phone: ${confirmed.phone}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-white/25 px-4 py-2.5 text-[13px] font-semibold text-[#F9F8F6] hover:border-[#C5A47E] hover:text-[#C5A47E]"
              >
                Confirm on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-white/70">Select Model</label>
                <select
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full border border-white/15 bg-[#12151C] px-3.5 py-2.5 text-[13px] text-[#F9F8F6] outline-none focus:border-[#C5A47E]"
                >
                  {ARENA_MODELS.map((m) => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-white/70">Locality</label>
                <select
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full border border-white/15 bg-[#12151C] px-3.5 py-2.5 text-[13px] text-[#F9F8F6] outline-none focus:border-[#C5A47E]"
                >
                  {DEALERSHIP_INFO.localities.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-white/70">
                  <Calendar className="h-3.5 w-3.5 text-[#C5A47E]" /> Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-white/15 bg-[#12151C] px-3.5 py-2.5 text-[13px] text-[#F9F8F6] outline-none focus:border-[#C5A47E]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-white/70">Time Slot</label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full border border-white/15 bg-[#12151C] px-3.5 py-2.5 text-[13px] text-[#F9F8F6] outline-none focus:border-[#C5A47E]"
                >
                  {TIME_SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-white/70">Full Name</label>
                <input
                  type="text"
                  placeholder="Rajesh Kulkarni"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full border border-white/15 bg-[#12151C] px-3.5 py-2.5 text-[13px] text-[#F9F8F6] outline-none focus:border-[#C5A47E]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-white/70">Mobile Number</label>
                <input
                  type="tel"
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-white/15 bg-[#12151C] px-3.5 py-2.5 font-mono text-[13px] text-[#F9F8F6] outline-none focus:border-[#C5A47E]"
                />
              </div>
            </div>

            {error && <p className="text-[12px] font-medium text-[#FCA5A5]">{error}</p>}

            <button
              type="submit"
              className="mt-2 w-full bg-[#F9F8F6] px-5 py-3.5 text-[13px] font-semibold tracking-[0.03em] text-[#0B0D11] transition-colors hover:bg-[#C5A47E]"
            >
              Confirm Doorstep Test Drive
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-white/45">
              <MapPin className="h-3 w-3 text-[#C5A47E]" />
              Complimentary dispatch from Pratap Nagar, Naubad Road.
            </p>
          </form>
        )}

        {recentBookings.length > 0 && !confirmed && (
          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="font-mono text-[10px] tracking-[0.1em] text-white/45">RECENT REQUESTS</p>
            <div className="mt-2 space-y-1">
              {recentBookings.slice(0, 2).map((b) => (
                <div key={b.id} className="flex items-center justify-between text-[12px] text-white/65">
                  <span className="truncate">{b.modelName} · {b.locality}</span>
                  <span className="shrink-0 font-mono text-[11px] text-[#C5A47E]">{b.date}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
