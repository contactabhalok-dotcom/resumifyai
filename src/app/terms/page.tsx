import type { Metadata } from "next";
import "../legal.css";

export const metadata: Metadata = {
  title: "Terms of Service | Resumify AI",
  description: "Read the Terms of Service for Resumify AI. Understand your rights and responsibilities when using our AI resume builder platform.",
};

export default function TermsOfService() {
  return (
    <div className="legalPage">
      <div className="legalContainer">
        <div className="legalHeader">
          <span className="legalBadge">Legal</span>
          <h1>Terms of Service</h1>
          <p className="legalSubtitle">Last updated: April 27, 2026 · Effective immediately</p>
        </div>

        <div className="legalContent">
          <section className="legalSection">
            <h2>1. Acceptance of Terms</h2>
            <p>By accessing or using Resumify AI (&quot;the Service&quot;), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.</p>
          </section>

          <section className="legalSection">
            <h2>2. Description of Service</h2>
            <p>Resumify AI is an AI-powered resume builder that uses voice input and artificial intelligence to create professional, ATS-friendly resumes. The service includes:</p>
            <ul>
              <li>Voice-to-resume conversion using AI</li>
              <li>Resume templates and PDF generation</li>
              <li>ATS score analysis</li>
              <li>AI-powered chatbot assistance</li>
            </ul>
          </section>

          <section className="legalSection">
            <h2>3. User Accounts</h2>
            <p>To access certain features, you must sign in using Google Authentication. You are responsible for maintaining the confidentiality of your account and for all activities under your account.</p>
          </section>

          <section className="legalSection">
            <h2>4. Acceptable Use</h2>
            <p>You agree NOT to:</p>
            <ul>
              <li>Use the service for any illegal or unauthorized purpose</li>
              <li>Submit false, misleading, or fraudulent information</li>
              <li>Attempt to reverse-engineer or scrape our AI models</li>
              <li>Use the service to create resumes for fraudulent job applications</li>
              <li>Share your account credentials with others</li>
            </ul>
          </section>

          <section className="legalSection">
            <h2>5. Subscription and Payments</h2>
            <p><strong>Free Plan:</strong> Available to all users with limited features (1 resume, standard templates).</p>
            <p><strong>Pro Plan (₹99/month):</strong> Provides unlimited resumes, premium templates, ATS analysis, and priority support. Subscriptions auto-renew monthly and can be cancelled at any time.</p>
            <p>All payments are processed securely. We do not store credit card information on our servers.</p>
          </section>

          <section className="legalSection">
            <h2>6. Intellectual Property</h2>
            <p>The resumes generated using our service are owned by you. The Resumify AI platform, including its AI models, UI, and technology, is owned by Resumify AI and protected by copyright law.</p>
          </section>

          <section className="legalSection">
            <h2>7. Disclaimer of Warranties</h2>
            <p>The Service is provided &quot;as is&quot; without warranties of any kind. We do not guarantee that AI-generated resumes will result in job interviews or employment.</p>
          </section>

          <section className="legalSection">
            <h2>8. Limitation of Liability</h2>
            <p>Resumify AI shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service. Our maximum liability shall not exceed the amount paid by you in the past 3 months.</p>
          </section>

          <section className="legalSection">
            <h2>9. Termination</h2>
            <p>We reserve the right to suspend or terminate your account at any time for violation of these terms. You may delete your account at any time by contacting support.</p>
          </section>

          <section className="legalSection">
            <h2>10. Changes to Terms</h2>
            <p>We may update these Terms periodically. Continued use of the Service after changes constitutes acceptance of the new Terms. We will notify users of significant changes via email.</p>
          </section>

          <section className="legalSection">
            <h2>11. Contact</h2>
            <p>For questions about these Terms, please contact us at: <strong>legal@resumify.ai</strong></p>
          </section>
        </div>
      </div>
    </div>
  );
}
