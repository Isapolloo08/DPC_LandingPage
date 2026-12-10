import { useDialogAccessibility } from "../ui/useDialogAccessibility";
import React, { useState } from "react";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  User,
  Mail,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Send,
  Ticket,
  ExternalLink,
} from "lucide-react";
import confetti from "canvas-confetti";
import { ChurchEvent } from "../../types/church";
import { CHURCH_INFO } from "../../data/churchInfo";
import {
  submitPublicEventRsvp,
  type EventRsvpAnswer,
  type PublicEventRsvpResponse,
} from "../../services/api";

const RSVP_OPTIONS: Array<{ value: EventRsvpAnswer; label: string; sub: string }> = [
  { value: "yes", label: "Yes, I'm going", sub: "Save my seat" },
  { value: "maybe", label: "Not sure yet", sub: "Tentative" },
  { value: "no", label: "Can't make it", sub: "Send regrets" },
];

interface EventRsvpModalProps {
  event: ChurchEvent | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EventRsvpModal: React.FC<EventRsvpModalProps> = ({
  event,
  isOpen,
  onClose,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    guestsCount: "1",
    answer: "yes" as EventRsvpAnswer,
    reason: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] =
    useState<PublicEventRsvpResponse | null>(null);

  const handleReset = () => {
    if (isSubmitting) return;
    setConfirmation(null);
    setErrorMessage(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      guestsCount: "1",
      answer: "yes",
      reason: "",
    });
    onClose();
  };

  const dialogRef = useDialogAccessibility(isOpen, handleReset);

  if (!isOpen || !event) return null;

  const attendeesCount = Math.min(
    20,
    Math.max(1, Number.parseInt(formData.guestsCount, 10) || 1),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (!trimmedName) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await submitPublicEventRsvp(event.id, {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        attendees_count: formData.answer === "no" ? 1 : attendeesCount,
        answer: formData.answer,
        reason: formData.reason.trim(),
      });

      setConfirmation(result);

      if (formData.answer === "yes") {
        try {
          confetti({
            particleCount: 70,
            spread: 60,
            origin: { y: 0.6 },
            colors: ["#d4af37", "#60a5fa", "#34d399", "#ffffff"],
          });
        } catch {
          // fallback
        }
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const passReference = confirmation?.invitationToken
    ? `REF-${confirmation.invitationToken.slice(0, 8).toUpperCase()}`
    : "CONFIRMED";

  const formattedDeadline = (() => {
    if (!event.rsvpDeadlineIso) return null;
    const d = new Date(event.rsvpDeadlineIso);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  })();

  const isRsvpClosed = Boolean(
    event.rsvpClosed ||
      (event.rsvpDeadlineIso &&
        !isNaN(new Date(event.rsvpDeadlineIso).getTime()) &&
        new Date(event.rsvpDeadlineIso).getTime() < Date.now()),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleReset();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Event details and RSVP"
        tabIndex={-1}
        className="modal-surface relative w-full max-w-xl bg-[#0c192c] rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-8 shadow-2xl border border-dpc-gold-500/50 max-h-[92vh] sm:max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleReset}
          disabled={isSubmitting}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmation ? (
          <div className="text-center py-6 space-y-5 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-950/50">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-dpc-gold-400">
                {formData.answer === "yes"
                  ? "Registration Confirmed!"
                  : formData.answer === "maybe"
                    ? "Tentative Response Saved"
                    : "Response Recorded"}
              </span>
              <h3 className="text-2xl font-bold text-white font-serif mt-1">
                {formData.answer === "yes"
                  ? `See You at ${event.title}!`
                  : formData.answer === "maybe"
                    ? `We Hope to See You at ${event.title}`
                    : `Thank You for Letting Us Know`}
              </h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto mt-2 leading-relaxed font-light">
                {confirmation.message}
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-2 leading-relaxed">
                {formData.answer !== "no" && (
                  <>
                    {formData.answer === "yes" ? "Reserved" : "Noted"}{" "}
                    <strong className="text-white">
                      {attendeesCount}{" "}
                      {attendeesCount === 1 ? "seat" : "seats"}
                    </strong>{" "}
                    under{" "}
                    <strong className="text-dpc-gold-300">
                      {formData.name.trim()}
                    </strong>
                    .{" "}
                  </>
                )}
                Check{" "}
                <strong className="text-white">{formData.email.trim()}</strong>{" "}
                (including your spam folder) if you ever need to update or cancel
                your RSVP via the emailed link.
              </p>
            </div>

            {/* Digital Event Pass */}
            <div className="bg-dpc-navy-950/90 rounded-2xl p-5 border border-dpc-gold-500/30 text-left space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-dpc-gold-400" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    DPC Event Pass
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-dpc-gold-500/20 text-dpc-gold-300 px-2 py-0.5 rounded border border-dpc-gold-500/30">
                  {passReference}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Date:
                  </span>
                  <span className="font-semibold text-white">{event.date}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Time:
                  </span>
                  <span className="font-semibold text-white">{event.time}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Attendees:
                  </span>
                  <span className="font-semibold text-white">
                    {attendeesCount}{" "}
                    {attendeesCount === 1 ? "person" : "people"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Venue:
                  </span>
                  <span className="font-semibold text-white">
                    {event.location}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-full py-3 rounded-xl text-sm font-bold text-dpc-navy-950 bg-gradient-to-r from-dpc-gold-400 to-dpc-gold-300 hover:from-dpc-gold-300 hover:to-dpc-gold-200 shadow-gold-glow transition-all cursor-pointer"
            >
              Done & Return
            </button>
          </div>
        ) : (
          <div>
            {/* Modal Header */}
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-dpc-gold-500/20 text-dpc-gold-300 border border-dpc-gold-500/30">
                {event.badge || `${event.category} Event`}
              </span>
              <h3 className="text-2xl font-bold text-white font-serif mt-2">
                {event.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 font-light leading-relaxed">
                {event.description}
              </p>
            </div>

            {/* Logistics summary */}
            <div className="bg-dpc-navy-950/80 rounded-2xl p-4 border border-white/10 space-y-2 text-xs text-slate-300 mb-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-dpc-gold-400 shrink-0" />
                <span>
                  {event.date} • {event.time}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-dpc-gold-400 shrink-0" />
                <span>{event.location}</span>
              </div>
              {event.speakerOrLeader && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-dpc-gold-400 shrink-0" />
                  <span>Led by: {event.speakerOrLeader}</span>
                </div>
              )}
            </div>

            {/* RSVP Form */}
            {event.registrationOpen ? (
              isRsvpClosed ? (
                <div className="event-rsvp-closed" role="status">
                  <div className="event-rsvp-closed-head">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <strong>
                      Online RSVP closed
                      {formattedDeadline ? ` on ${formattedDeadline}` : ""}
                    </strong>
                  </div>
                  <p>
                    New online registrations for this event have closed.{" "}
                    <strong>Already registered?</strong> You can still update or
                    cancel your answer using the personal link in your
                    confirmation email until the event starts.
                  </p>
                  <div className="event-rsvp-closed-actions">
                    <a
                      href={CHURCH_INFO.contact.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="event-rsvp-contact-link"
                    >
                      Message us on Facebook <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`mailto:${CHURCH_INFO.contact.email}`}
                      className="event-rsvp-contact-link"
                    >
                      <Mail className="w-3.5 h-3.5" /> Email church office
                    </a>
                  </div>
                </div>
              ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-dpc-gold-400">
                    Register / Reserve Your Seat
                  </h4>
                  {formattedDeadline && (
                    <span className="event-rsvp-deadline">
                      <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      Respond by {formattedDeadline}
                    </span>
                  )}
                </div>

                <fieldset
                  disabled={isSubmitting}
                  className="space-y-4 border-0 p-0 m-0"
                >
                  <div>
                    <span className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Will You Attend? *
                    </span>
                    <div
                      className="event-rsvp-choices"
                      role="radiogroup"
                      aria-label="Will you attend?"
                    >
                      {RSVP_OPTIONS.map((opt) => {
                        const active = formData.answer === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            className={`event-rsvp-choice${active ? " is-selected" : ""}`}
                            onClick={() =>
                              setFormData({ ...formData, answer: opt.value })
                            }
                          >
                            <strong>{opt.label}</strong>
                            <span>{opt.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="event-name"
                      className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1"
                    >
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      id="event-name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="e.g. Maria Santos"
                      className="w-full px-4 py-2.5 rounded-xl bg-dpc-navy-950/90 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-dpc-gold-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="event-email"
                      className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1"
                    >
                      Email Address *
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        id="event-email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="e.g. maria@example.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-dpc-navy-950/90 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-dpc-gold-400"
                      />
                    </div>
                    <p className="event-rsvp-helper flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        We&apos;ll send your confirmation and a link to change
                        your answer if needed.
                      </span>
                    </p>
                  </div>

                  <div
                    className={
                      formData.answer === "no"
                        ? "grid grid-cols-1 gap-3"
                        : "grid grid-cols-1 sm:grid-cols-2 gap-3"
                    }
                  >
                    <div>
                      <label
                        htmlFor="event-phone"
                        className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1"
                      >
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        id="event-phone"
                        autoComplete="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="0917 123 4567"
                        className="w-full px-4 py-2.5 rounded-xl bg-dpc-navy-950/90 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-dpc-gold-400"
                      />
                    </div>

                    {formData.answer !== "no" && (
                      <div>
                        <label
                          htmlFor="event-guestsCount"
                          className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1"
                        >
                          Number of Attendees
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          required
                          id="event-guestsCount"
                          value={formData.guestsCount}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              guestsCount: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2.5 rounded-xl bg-dpc-navy-950/90 border border-white/10 text-white text-sm focus:outline-none focus:border-dpc-gold-400"
                        />
                      </div>
                    )}
                  </div>

                  {formData.answer !== "yes" && (
                    <div>
                      <label
                        htmlFor="event-reason"
                        className="block text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1"
                      >
                        Note / Reason (Optional)
                      </label>
                      <textarea
                        id="event-reason"
                        rows={2}
                        maxLength={500}
                        value={formData.reason}
                        onChange={(e) =>
                          setFormData({ ...formData, reason: e.target.value })
                        }
                        placeholder={
                          formData.answer === "maybe"
                            ? "e.g. Checking work schedule, will confirm soon"
                            : "e.g. Out of town on this date"
                        }
                        className="w-full px-4 py-2.5 rounded-xl bg-dpc-navy-950/90 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-dpc-gold-400"
                      />
                    </div>
                  )}
                </fieldset>

                {errorMessage && (
                  <div role="alert" className="event-rsvp-error">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 rounded-xl text-sm font-bold text-dpc-navy-950 bg-gradient-to-r from-dpc-gold-400 via-dpc-gold-300 to-dpc-gold-400 hover:from-dpc-gold-300 hover:to-dpc-gold-200 shadow-gold-glow flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Response...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>
                        {formData.answer === "yes"
                          ? "Confirm Event Registration"
                          : formData.answer === "maybe"
                            ? "Save Tentative Response"
                            : "Send Response"}
                      </span>
                    </>
                  )}
                </button>
              </form>
              )
            ) : (
              <div className="text-center py-4 text-slate-300 text-sm">
                <p>
                  This is an open churchwide event. No pre-registration
                  required. Everyone is warmly invited!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
