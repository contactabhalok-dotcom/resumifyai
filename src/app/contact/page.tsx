import type { Metadata } from "next";
import "../legal.css";

export const metadata: Metadata = {
  title: "Contact Us | Resumify AI",
  description: "Get in touch with the Resumify AI team. We're here to help with questions about our AI resume builder, pricing, technical support, and more.",
};

export default function Contact() {
  return (
    <div className="legalPage">
      <div className="legalContainer" style={{ maxWidth: "1100px" }}>
        <div className="legalHeader">
          <span className="legalBadge">Get in Touch</span>
          <h1>Contact Us</h1>
          <p className="legalSubtitle">Have questions? We&apos;d love to hear from you. We&apos;ll respond within 24 hours.</p>
        </div>

        <div className="contactGrid">
          <div className="legalSection formCard">
            <h2>Send a Message</h2>
            <div className="contactForm">
              <div className="formField">
                <label>Your Name</label>
                <input type="text" placeholder="Rahul Sharma" className="formInput" />
              </div>
              <div className="formField">
                <label>Email Address</label>
                <input type="email" placeholder="rahul@example.com" className="formInput" />
              </div>
              <div className="formField">
                <label>Subject</label>
                <select className="formInput">
                  <option>General Question</option>
                  <option>Technical Support</option>
                  <option>Billing &amp; Pricing</option>
                  <option>Feature Request</option>
                  <option>Bug Report</option>
                  <option>Partnership</option>
                </select>
              </div>
              <div className="formField">
                <label>Message</label>
                <textarea rows={5} placeholder="Tell us how we can help you..." className="formInput formTextarea" />
              </div>
              <button className="submitBtn">Send Message →</button>
            </div>
          </div>

          <div className="infoSide">
            <div className="legalSection infoCard">
              <div className="infoIcon">📧</div>
              <h3>Email Support</h3>
              <p className="infoValue">support@resumify.ai</p>
              <span className="infoNote">Response within 24 hours</span>
            </div>
            <div className="legalSection infoCard">
              <div className="infoIcon">💬</div>
              <h3>Live Chat</h3>
              <p className="infoValue">Available on the website</p>
              <span className="infoNote">Click the chat icon (bottom right)</span>
            </div>
            <div className="legalSection infoCard">
              <div className="infoIcon">🕐</div>
              <h3>Support Hours</h3>
              <p className="infoValue">Mon – Sat: 9 AM – 8 PM IST</p>
              <span className="infoNote">Sunday: 11 AM – 5 PM IST</span>
            </div>
            <div className="legalSection infoCard">
              <div className="infoIcon">🇮🇳</div>
              <h3>Made in India</h3>
              <p className="infoValue">Proudly built for Indian job seekers</p>
              <span className="infoNote">Supports Hindi, English, Hinglish</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
