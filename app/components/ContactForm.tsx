"use client";

// Website contact form → POST /api/contact → admin dashboard "Messages".

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "/api";

type Status = "idle" | "sending" | "sent" | "error";

const inputClass =
  "w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-yellow-400 transition-colors";

export default function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    website: "", // honeypot: hidden from people, bots fill it in
  });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const update =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.message.trim().length < 10) {
      setError("Please write a message of at least 10 characters.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`${API}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not send your message.");
      }
      setStatus("sent");
      setForm({ name: "", email: "", phone: "", subject: "", message: "", website: "" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send your message.");
    }
  };

  if (status === "sent") {
    return (
      <div className="text-center py-10" role="status">
        <CheckCircle2 className="w-14 h-14 text-yellow-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">Message sent</h3>
        <p className="text-gray-300 mb-6">
          Thanks for reaching out. We typically respond within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-yellow-400 hover:text-yellow-300 font-medium"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="block text-sm text-gray-300 mb-1">
            Name *
          </label>
          <input
            id="contact-name"
            required
            maxLength={100}
            autoComplete="name"
            value={form.name}
            onChange={update("name")}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-sm text-gray-300 mb-1">
            Email *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={255}
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="block text-sm text-gray-300 mb-1">
            Phone (optional)
          </label>
          <input
            id="contact-phone"
            type="tel"
            maxLength={30}
            autoComplete="tel"
            value={form.phone}
            onChange={update("phone")}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-subject" className="block text-sm text-gray-300 mb-1">
            Subject
          </label>
          <input
            id="contact-subject"
            maxLength={150}
            value={form.subject}
            onChange={update("subject")}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm text-gray-300 mb-1">
          Message *
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          value={form.message}
          onChange={update("message")}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Honeypot: off-screen and skipped by keyboard/screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={update("website")}
        />
      </div>

      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-300 disabled:bg-gray-700 disabled:text-gray-400 text-black font-bold py-3 px-8 rounded-lg transition-colors"
      >
        <Send className="w-5 h-5" />
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
