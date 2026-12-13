"use client";

import { useState } from "react";
import { Mail, Phone, Loader2, CheckCircle2 } from "lucide-react";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";
import "@/app/(shop)/marginalia-pages.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");
  const [errs, setErrs] = useState<Record<string, boolean>>({});

  function set(key: keyof typeof formData, value: string) {
    setFormData({ ...formData, [key]: value });
    if (errs[key]) setErrs({ ...errs, [key]: false });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const found = {
      name: !formData.name.trim(),
      email: !EMAIL_RE.test(formData.email.trim()),
      subject: !formData.subject.trim(),
      message: !formData.message.trim(),
    };
    setErrs(found);
    if (Object.values(found).some(Boolean)) return;

    setIsLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setIsSuccess(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="sp-page">
      <p className="sp-eyebrow">We read every message</p>
      <h1 className="sp-h1">
        Get in <em>touch</em>.
      </h1>
      <p className="sp-lead">
        Have a question about study packs, delivery, or bulk school orders? Send us a message.
      </p>

      <div className="sp-contact">
        <div className="sp-info">
          <div className="sp-card">
            <Mail className="w-5 h-5" strokeWidth={1.5} />
            <div>
              <p className="cap">Email us</p>
              <p className="val">smartprepstation@gmail.com</p>
            </div>
          </div>

          <div className="sp-card">
            <Phone className="w-5 h-5" strokeWidth={1.5} />
            <div>
              <p className="cap">Call or WhatsApp</p>
              <p className="val">+92 334 3520477</p>
            </div>
          </div>

          <div className="sp-card" style={{ display: "block" }}>
            <p className="cap">Follow us</p>
            <div className="sp-soc">
              <a
                href="https://api.whatsapp.com/send/?phone=923343520477&text=Hi%21+I+have+a+question+about+a+product%2Fitem+in+your+store.+Can+you+help+me%3F&type=phone_number&app_absent=0"
                aria-label="WhatsApp"
              >
                <FaWhatsapp size={17} />
              </a>
              <a
                href="https://www.instagram.com/smartprep_station?stkn=dXZpamQzbXJ2c3Rj"
                aria-label="Instagram"
              >
                <FaInstagram size={17} />
              </a>
            </div>
          </div>
        </div>

        <div className="sp-card">
          {isSuccess ? (
            <div className="sp-done">
              <CheckCircle2 className="w-10 h-10 mx-auto" style={{ color: "var(--accent)" }} strokeWidth={1.5} />
              <h3>Message sent</h3>
              <p style={{ color: "var(--dim)" }}>
                Thank you for reaching out. We will reply within 24 hours.
              </p>
              <button type="button" className="sp-link" style={{ marginTop: 22 }} onClick={() => setIsSuccess(false)}>
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {error && <div className="sp-banner err">{error}</div>}

              <div className="sp-two">
                <div className={`sp-field ${errs.name ? "err" : ""}`}>
                  <label htmlFor="contact-name">Your name</label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="Full name"
                  />
                  {errs.name && <p className="sp-msg">Add your name.</p>}
                </div>
                <div className={`sp-field ${errs.email ? "err" : ""}`}>
                  <label htmlFor="contact-email">Your email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="you@example.com"
                  />
                  {errs.email && <p className="sp-msg">Enter a valid email, like name@example.com.</p>}
                </div>
              </div>

              <div className={`sp-field ${errs.subject ? "err" : ""}`}>
                <label htmlFor="contact-subject">Subject</label>
                <input
                  id="contact-subject"
                  name="subject"
                  value={formData.subject}
                  onChange={(e) => set("subject", e.target.value)}
                  placeholder="Order inquiry, syllabus question, etc."
                />
                {errs.subject && <p className="sp-msg">Add a subject.</p>}
              </div>

              <div className={`sp-field ${errs.message ? "err" : ""}`}>
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={(e) => set("message", e.target.value)}
                  rows={5}
                  placeholder="Write your message..."
                />
                {errs.message && <p className="sp-msg">Write a message for us.</p>}
              </div>

              <button type="submit" disabled={isLoading} className="sp-btn" style={{ marginTop: 6 }}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
