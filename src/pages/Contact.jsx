import { useState } from "react";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaClock, FaPaperPlane } from "react-icons/fa";
import { PageHero, pillPrimary } from "../components/store/StoreUI";
import { Field, inputClass } from "../components/ui/Kit";

export const STORE_EMAIL = "info@beautyflow.com";

const details = [
  { icon: FaPhoneAlt, title: "Call us", lines: ["+94 70 162 8966", "+94 11 174 8754"], href: "tel:+94701628966" },
  { icon: FaEnvelope, title: "E-mail", lines: [STORE_EMAIL], href: `mailto:${STORE_EMAIL}` },
  { icon: FaMapMarkerAlt, title: "Visit", lines: ["45 Keselwatta Street", "Colombo 03, Sri Lanka"] },
  { icon: FaClock, title: "Hours", lines: ["Online orders 24 hours", "Cash on delivery island-wide"] },
];

const EMPTY = { name: "", phone: "", email: "", subject: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const v = {};
    if (!form.name.trim()) v.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) v.email = "Please enter a valid e-mail address.";
    if (form.phone && !/^\+?[0-9 ]{9,15}$/.test(form.phone)) v.phone = "Please enter a valid phone number.";
    if (form.message.trim().length < 10) v.message = "Please write at least 10 characters.";
    setErrors(v);
    if (Object.keys(v).length) return;
    // No contact endpoint exists on the API yet, so hand the message to the visitor's e-mail app.
    const body = `${form.message}\n\n${form.name}\n${form.email}${form.phone ? `\n${form.phone}` : ""}`;
    window.location.href = `mailto:${STORE_EMAIL}?subject=${encodeURIComponent(form.subject || "Enquiry from the Beauty Flow website")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="bg-cream pb-20">
      <PageHero eyebrow="We're here to help" title="Get in touch" subtitle="Questions about a product, an order or a delivery? Send us a note and we'll reply soon." crumbs={[{ label: "Contact" }]} />

      <div className="container mx-auto px-4 mt-4 grid lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-2 grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {details.map(({ icon: Icon, title, lines, href }) => {
            const inner = (
              <>
                <span className="w-12 h-12 rounded-full bg-blush text-pink-600 flex items-center justify-center shrink-0"><Icon /></span>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gray-500">{title}</p>
                  {lines.map((l) => <p key={l} className="text-gray-900">{l}</p>)}
                </div>
              </>
            );
            const cls = "flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-soft p-5";
            return href ? <a key={title} href={href} className={`${cls} hover:border-pink-200 transition`}>{inner}</a> : <div key={title} className={cls}>{inner}</div>;
          })}
        </div>

        <form onSubmit={submit} noValidate className="lg:col-span-3 bg-white rounded-[2rem] border border-gray-100 shadow-soft p-6 md:p-10 space-y-5">
          <div>
            <h2 className="font-display text-3xl font-semibold text-ink">Send a message</h2>
            <p className="text-sm text-gray-500 mt-1">Your e-mail app will open with the message ready to send.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Your name" htmlFor="c-name" error={errors.name} required><input id="c-name" className={inputClass} value={form.name} onChange={set("name")} autoComplete="name" /></Field>
            <Field label="Phone" htmlFor="c-phone" error={errors.phone}><input id="c-phone" className={inputClass} value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="07X XXX XXXX" /></Field>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="E-mail" htmlFor="c-email" error={errors.email} required><input id="c-email" type="email" className={inputClass} value={form.email} onChange={set("email")} autoComplete="email" /></Field>
            <Field label="Subject" htmlFor="c-subject"><input id="c-subject" className={inputClass} value={form.subject} onChange={set("subject")} placeholder="e.g. Order BF-…" /></Field>
          </div>
          <Field label="Message" htmlFor="c-message" error={errors.message} required>
            <textarea id="c-message" rows={5} maxLength={2000} className={inputClass} value={form.message} onChange={set("message")} />
          </Field>
          <button type="submit" className={pillPrimary}><FaPaperPlane size={11} /> Send message</button>
        </form>
      </div>
    </div>
  );
}
