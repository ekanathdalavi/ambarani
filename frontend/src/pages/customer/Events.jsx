import { CalendarDays, Clock, MapPin, MessageCircle } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import InstagramIcon from "../../components/InstagramIcon";
import SectionHeading from "../../components/SectionHeading";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { getEvents } from "../../services/shopService";
import { INSTAGRAM_URL, whatsappLink } from "../../utils/constants";
import { eventStatus, formatEventDates } from "../../utils/dates";
import { optimizedImage, srcSetFor } from "../../utils/media";

const BADGES = {
  live: ["Happening now", "bg-gold text-maroon-dark"],
  upcoming: ["Upcoming", "bg-maroon text-cream"],
  past: ["Past event", "bg-gray-200 text-gray-700"],
};

function EventCard({ event, today }) {
  const status = eventStatus(event, today);
  const [badgeLabel, badgeClass] = BADGES[status];
  const dates = formatEventDates(event.startDate, event.endDate);
  const place = [event.venue, event.city].filter(Boolean).join(", ");

  return (
    <article className={`flex flex-col overflow-hidden rounded-lg border border-gold/40 bg-white ${status === "past" ? "opacity-85" : ""}`}>
      <div className="relative aspect-[16/9] bg-maroon">
        {event.image?.url ? (
          <img
            src={optimizedImage(event.image.url, 800)}
            srcSet={srcSetFor(event.image.url, [480, 800, 1200])}
            sizes="(min-width: 768px) 45vw, 100vw"
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover ${status === "past" ? "grayscale" : ""}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gold">
            <CalendarDays size={48} />
          </div>
        )}
        <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${badgeClass}`}>{badgeLabel}</span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-2xl font-semibold leading-snug text-maroon">{event.title}</h2>

        <ul className="mt-3 space-y-2 text-sm text-charcoal/80">
          <li className="flex gap-2">
            <CalendarDays size={18} className="mt-0.5 shrink-0 text-gold-dark" /> <span>{dates}</span>
          </li>
          {event.timings && (
            <li className="flex gap-2">
              <Clock size={18} className="mt-0.5 shrink-0 text-gold-dark" /> <span>{event.timings}</span>
            </li>
          )}
          <li className="flex gap-2">
            <MapPin size={18} className="mt-0.5 shrink-0 text-gold-dark" />
            <span>
              {place}
              {event.address && <span className="block text-charcoal/60">{event.address}</span>}
            </span>
          </li>
        </ul>

        {event.description && (
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-charcoal/80">{event.description}</p>
        )}

        {status !== "past" && (
          <div className="mt-5 flex flex-wrap gap-3 pt-1">
            {event.mapUrl && (
              <a
                href={event.mapUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon px-5 text-sm font-medium text-maroon transition hover:bg-maroon hover:text-cream"
              >
                <MapPin size={16} /> View on map
              </a>
            )}
            <a
              href={whatsappLink(`Hello AMBARANI, I would like to know more about ${event.title} (${dates}).`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-maroon px-5 text-sm font-medium text-cream transition hover:bg-maroon-light"
            >
              <MessageCircle size={16} /> Ask on WhatsApp
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

function SkeletonCards() {
  return (
    <div className="grid gap-6 md:grid-cols-2" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i} className="h-96 animate-pulse rounded-lg bg-cream/70" />
      ))}
    </div>
  );
}

export default function Events() {
  useDocumentTitle("Events");
  const { data, loading, error, retry } = useApi(getEvents, "events");

  return (
    <Container className="py-8 md:py-12">
      <SectionHeading
        eyebrow="Meet us in person"
        title="Events"
        subtitle="Exhibitions and pop-up shows where you can see and try on our jewellery."
      />

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : loading && !data ? (
        <SkeletonCards />
      ) : (
        <>
          {data.upcoming.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {data.upcoming.map((event) => (
                <EventCard key={event._id} event={event} today={data.today} />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-lg border border-gold/40 bg-white px-6 py-12 text-center">
              <CalendarDays size={44} className="mx-auto text-gold" />
              <h2 className="mt-4 text-2xl font-semibold text-maroon">No upcoming exhibitions right now</h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                We will announce our next exhibition here first. Follow us on Instagram or message us on WhatsApp to hear about it.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon px-5 text-sm font-medium text-maroon transition hover:bg-maroon hover:text-cream"
                >
                  <InstagramIcon size={16} /> Follow on Instagram
                </a>
                <Button to="/shop">Browse jewellery</Button>
              </div>
            </div>
          )}

          {data.past.length > 0 && (
            <section className="mt-14">
              <h2 className="mb-5 text-2xl font-semibold text-maroon">Past events</h2>
              <div className="grid gap-6 md:grid-cols-2">
                {data.past.map((event) => (
                  <EventCard key={event._id} event={event} today={data.today} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </Container>
  );
}