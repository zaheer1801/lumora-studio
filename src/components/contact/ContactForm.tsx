"use client";

import { useState } from "react";
import clsx from "clsx";
import { ButtonAnchor } from "@/components/ui/Button";
import { MailIcon, WhatsAppIcon } from "@/components/ui/icons";
import { contact, contactForm, whatsappLink } from "@/config/site";

/**
 * The enquiry form.
 *
 * It is a plain HTML form that POSTs to Netlify Forms — no fetch, no onSubmit
 * handler — so it still works with JavaScript switched off, and so Netlify's
 * build-time form parser finds it in the exported HTML. The attributes that do
 * that work are:
 *
 *   name="contact"              the form's name in the Netlify dashboard
 *   data-netlify="true"         tells Netlify to capture submissions
 *   data-netlify-honeypot       the hidden field bots fill in and humans do not
 *   <input name="form-name">    identifies the form in the POST body
 *
 * The React state here exists only for the two progressive extras: "Send via
 * WhatsApp" and "Send via email", which compose a message out of whatever has
 * been typed so far. No field value ever leaves the page except through the
 * visitor's own form submit, WhatsApp, or mail client.
 */

const EMPTY = {
  name: "",
  business: "",
  phone: "",
  email: "",
  service: "",
  message: "",
};

const fieldClass =
  "w-full rounded-xl bg-ink/60 px-4 py-3.5 text-[0.9375rem] text-white placeholder:text-mist-dim/70 " +
  "ring-1 ring-[color-mix(in_srgb,#B8C2D9_18%,transparent)] transition-[box-shadow,background-color] duration-200 " +
  "hover:ring-[color-mix(in_srgb,#B8C2D9_30%,transparent)] focus:outline-none focus:ring-2 focus:ring-amber";

const labelClass = "block text-[0.8125rem] font-medium text-mist";

export function ContactForm() {
  const [values, setValues] = useState(EMPTY);

  const set = (key: keyof typeof EMPTY) => (event: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [key]: event.target.value }));

  /** Builds the same plain-text summary for WhatsApp and for email. */
  const summary = () => {
    const lines = [
      values.name && `Name: ${values.name}`,
      values.business && `Business: ${values.business}`,
      values.phone && `Phone: ${values.phone}`,
      values.email && `Email: ${values.email}`,
      values.service && `Interested in: ${values.service}`,
      values.message && `\n${values.message}`,
    ].filter(Boolean);

    if (lines.length === 0) {
      return "Hi Lumora Studio, I'd like to talk about my business.";
    }
    return `Hi Lumora Studio, I'd like to talk about my business.\n\n${lines.join("\n")}`;
  };

  const mailto = () => {
    const subject = values.business
      ? `Enquiry from ${values.business}`
      : "Enquiry from the Lumora Studio website";
    return `${contact.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary())}`;
  };

  return (
    <div>
      <form
        name={contactForm.name}
        method="POST"
        action="/contact/thanks/"
        data-netlify="true"
        data-netlify-honeypot="bot-field"
        className="flex flex-col gap-5"
      >
        {/* Netlify needs the form's name in the POST body. */}
        <input type="hidden" name="form-name" value={contactForm.name} />

        {/* Honeypot: hidden from people, irresistible to bots. */}
        <p className="hidden">
          <label>
            Do not fill this in
            <input name="bot-field" tabIndex={-1} autoComplete="off" />
          </label>
        </p>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className={labelClass}>
              Your name <span className="text-amber">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Zaheer Dreepaul"
              value={values.name}
              onChange={set("name")}
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="business" className={labelClass}>
              Business name
            </label>
            <input
              id="business"
              name="business"
              type="text"
              autoComplete="organization"
              placeholder="Your business"
              value={values.business}
              onChange={set("business")}
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="phone" className={labelClass}>
              Phone / WhatsApp <span className="text-amber">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              placeholder="+230 5xxx xxxx"
              value={values.phone}
              onChange={set("phone")}
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@yourbusiness.mu"
              value={values.email}
              onChange={set("email")}
              className={fieldClass}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="service" className={labelClass}>
            What are you interested in?
          </label>
          <select
            id="service"
            name="service"
            value={values.service}
            onChange={set("service")}
            className={clsx(fieldClass, "appearance-none bg-[length:0]")}
          >
            <option value="">Choose one…</option>
            {contactForm.serviceOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="message" className={labelClass}>
            What would you like to sort out? <span className="text-amber">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder="How customers reach you now, roughly how many messages a day, and what keeps slipping."
            value={values.message}
            onChange={set("message")}
            className={clsx(fieldClass, "resize-y")}
          />
        </div>

        <button
          type="submit"
          className="tap mt-1 w-full justify-center rounded-full bg-amber px-7 py-4 text-base font-medium text-ink shadow-[0_1px_0_0_rgba(255,255,255,0.35)_inset,0_10px_30px_-12px_rgba(245,166,35,0.65)] transition-colors duration-200 hover:bg-amber-soft"
        >
          Send enquiry
        </button>

        <p className="text-[0.8125rem] leading-relaxed text-mist-dim">
          {contact.replyTime}. We only use what you type here to reply to you — see the{" "}
          <a href="/privacy/" className="text-amber underline decoration-amber/40 underline-offset-2 hover:decoration-amber">
            privacy notice
          </a>
          .
        </p>
      </form>

      {/* --- the two shortcuts --- */}
      <div className="rule-dark mt-9 pt-8">
        <h3 className="text-[0.8125rem] font-medium text-mist">
          Rather not fill in a form?
        </h3>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-mist-dim">
          These two take whatever you have typed above and put it straight into a message you
          can check before sending.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonAnchor href={whatsappLink(summary())} variant="primary">
            <WhatsAppIcon className="h-4 w-4" />
            Send via WhatsApp
          </ButtonAnchor>
          <ButtonAnchor href={mailto()} variant="secondary" external={false}>
            <MailIcon className="h-4 w-4" />
            Send via email
          </ButtonAnchor>
        </div>
      </div>
    </div>
  );
}
