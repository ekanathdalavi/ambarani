import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import FormField from "../../components/FormField";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import { CheckboxField, TextAreaField } from "../../components/admin/Fields";
import ImageField from "../../components/admin/ImageField";
import * as admin from "../../services/adminService";
import { eventStatus, formatEventDates } from "../../utils/dates";
import { optimizedImage } from "../../utils/media";

const STATUS = {
  live: ["Happening now", "bg-gold/30 text-maroon-dark"],
  upcoming: ["Upcoming", "bg-green-100 text-green-800"],
  past: ["Past", "bg-gray-200 text-gray-700"],
};

function check(f) {
  const e = {};
  if (f.title.trim().length < 3) e.title = "Enter the event title";
  if (!f.startDate) e.startDate = "Choose the start date";
  if (f.endDate && f.startDate && f.endDate < f.startDate) e.endDate = "The end date cannot be before the start date";
  if (f.venue.trim().length < 2) e.venue = "Enter the venue name";
  if (f.city.trim().length < 2) e.city = "Enter the city";
  if (f.mapUrl.trim() && !/^https:\/\/\S+$/i.test(f.mapUrl.trim())) e.mapUrl = "Paste a full link starting with https://";
  return e;
}

function EventForm({ event, onSave, onClose }) {
  const [form, setForm] = useState({
    title: event?.title ?? "",
    description: event?.description ?? "",
    startDate: event?.startDate ?? "",
    endDate: event && event.endDate !== event.startDate ? event.endDate : "",
    timings: event?.timings ?? "",
    venue: event?.venue ?? "",
    address: event?.address ?? "",
    city: event?.city ?? "",
    mapUrl: event?.mapUrl ?? "",
    isPublished: event?.isPublished ?? true,
  });
  const [image, setImage] = useState(event?.image?.url ? { url: event.image.url, publicId: event.image.publicId } : null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const local = check(form);
    setErrors(local);
    if (Object.keys(local).length) return;

    setSaving(true);
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim(),
        startDate: form.startDate,
        endDate: form.endDate || form.startDate, // one-day event
        timings: form.timings.trim(),
        venue: form.venue.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        mapUrl: form.mapUrl.trim(),
        isPublished: form.isPublished,
        image,
      });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
      setSaving(false);
    }
  };

  return (
    <Modal title={event ? "Edit event" : "New event"} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Event title" id="title" name="title" placeholder="e.g. Belagavi Wedding Jewellery Expo" value={form.title} onChange={onChange} error={errors.title} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Start date" id="startDate" name="startDate" type="date" value={form.startDate} onChange={onChange} error={errors.startDate} />
          <FormField label="End date (leave empty for a one-day event)" id="endDate" name="endDate" type="date" min={form.startDate || undefined} value={form.endDate} onChange={onChange} error={errors.endDate} />
        </div>
        <FormField label="Timings (optional)" id="timings" name="timings" placeholder="e.g. 10 AM to 8 PM daily" value={form.timings} onChange={onChange} error={errors.timings} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Venue name" id="venue" name="venue" placeholder="e.g. City Convention Hall" value={form.venue} onChange={onChange} error={errors.venue} />
          <FormField label="City" id="city" name="city" value={form.city} onChange={onChange} error={errors.city} />
        </div>
        <FormField label="Address (optional)" id="address" name="address" value={form.address} onChange={onChange} error={errors.address} />
        <FormField label="Google Maps link (optional)" id="mapUrl" name="mapUrl" type="url" placeholder="https://maps.app.goo.gl/..." value={form.mapUrl} onChange={onChange} error={errors.mapUrl} />
        <TextAreaField label="About this event (optional)" id="description" name="description" rows={4} maxLength={1000} value={form.description} onChange={onChange} error={errors.description} />
        <ImageField label="Banner photo (landscape, about 1600 × 900, works best)" kind="event-banner" value={image} onChange={setImage} />
        <CheckboxField label="Show on the website" hint="Untick to keep it saved but hidden from customers" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save event"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminEvents() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null); // null, "new", or an event
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await admin.listEvents());
      setError("");
    } catch (err) {
      setError(err.userMessage);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (payload) => {
    if (editing && editing !== "new") await admin.updateEvent(editing._id, payload);
    else await admin.createEvent(payload);
    setEditing(null);
    setNotice("Event saved");
    await load();
  };

  const toggleVisible = async (event) => {
    try {
      await admin.updateEvent(event._id, { isPublished: !event.isPublished });
      await load();
    } catch (err) {
      setError(err.userMessage);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await admin.removeEvent(toDelete._id);
      setNotice("Event deleted");
      await load();
    } catch (err) {
      setError(err.userMessage);
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-maroon">Events</h1>
        <Button onClick={() => setEditing("new")}><Plus size={16} /> Add Event</Button>
      </div>
      <p className="mt-2 text-sm text-charcoal/70">Exhibitions and shows. Customers see upcoming ones on the Events page.</p>

      {notice && <p className="mt-4 rounded bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {!data && !error ? (
        <Loader />
      ) : data && data.events.length === 0 ? (
        <p className="py-16 text-center text-charcoal/70">No events yet. Add your first exhibition when it is planned.</p>
      ) : (
        data && (
          <ul className="mt-6 space-y-3">
            {data.events.map((event) => {
              const [statusLabel, statusClass] = STATUS[eventStatus(event, data.today)];
              return (
                <li key={event._id} className="flex flex-col gap-4 rounded-lg border border-gold/40 bg-white p-4 sm:flex-row">
                  <div className="h-28 w-full shrink-0 overflow-hidden rounded bg-maroon sm:w-48">
                    {event.image?.url ? (
                      <img src={optimizedImage(event.image.url, 400)} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gold"><CalendarDays size={32} /></div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-semibold text-maroon">{event.title}</h2>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusClass}`}>{statusLabel}</span>
                      {!event.isPublished && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">Hidden</span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-charcoal/80">{formatEventDates(event.startDate, event.endDate)}</p>
                    <p className="text-sm text-charcoal/60">{event.venue}, {event.city}</p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                      <button type="button" onClick={() => setEditing(event)} className="min-h-10 text-maroon underline">Edit</button>
                      <button type="button" onClick={() => toggleVisible(event)} className="min-h-10 text-maroon underline">
                        {event.isPublished ? "Hide" : "Show"}
                      </button>
                      <button type="button" onClick={() => setToDelete(event)} className="min-h-10 text-red-700 underline">Delete</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )
      )}

      {editing && (
        <EventForm event={editing === "new" ? null : editing} onSave={save} onClose={() => setEditing(null)} />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this event?"
          message={`"${toDelete.title}" will be removed for good. If you only want to hide it from customers, use Hide instead.`}
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}