import type { Metadata } from "next";
import "../legal.css";

export const metadata: Metadata = {
  title: "Privacy Policy | Resumify AI",
  description: "Learn how Resumify AI collects, uses, and protects your personal data. We are committed to your privacy and data security.",
};

export default function PrivacyPolicy() {
  return (
    <div className="legalPage">
      <div className="legalContainer">
        <div className="legalHeader">
          <span className="legalBadge">Legal</span>
          <h1>Privacy Policy</h1>
          <p className="legalSubtitle">Last updated: April 27, 2026</p>
        </div>

        <div className="legalContent">
          <section className="legalSection">
            <h2>1. Information We Collect</h2>
            <p>When you use Resumify AI, we may collect the following types of information:</p>
            <ul>
              <li><strong>Personal Information:</strong> Your name, email address, and phone number that you provide during the resume creation process.</li>
              <li><strong>Voice Data:</strong> Audio recordings you provide for voice-to-resume conversion. These are processed in real-time and not stored permanently.</li>
              <li><strong>Usage Data:</strong> Information about how you interact with our platform, including pages visited, features used, and time spent.</li>
              <li><strong>Account Information:</strong> If you sign in with Google, we receive your name, email, and profile picture from Google.</li>
            </ul>
          </section>

          <section className="legalSection">
            <h2>2. How We Use Your Information</h2>
            <ul>
              <li>To generate your professional resume using AI</li>
              <li>To improve our AI models and service quality</li>
              <li>To send you important updates about your account or service changes</li>
              <li>To provide customer support</li>
              <li>To analyze usage patterns and improve the platform</li>
            </ul>
          </section>

          <section className="legalSection">
            <h2>3. Data Storage and Security</h2>
            <p>Your resume data is stored securely using Firebase and Supabase, both of which comply with industry-standard security practices. Voice recordings are processed by Groq AI and are not retained after transcription. We implement SSL encryption for all data in transit.</p>
          </section>

          <section className="legalSection">
            <h2>4. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul>
              <li><strong>Google Firebase:</strong> Authentication and database storage</li>
              <li><strong>Groq AI:</strong> Speech-to-text and resume generation</li>
              <li><strong>Supabase:</strong> Additional data storage</li>
            </ul>
            <p>Each of these services has their own privacy policies that govern their data practices.</p>
          </section>

          <section className="legalSection">
            <h2>5. Your Rights</h2>
            <p>You have the right to:</p>
            <ul>
              <li>Access the personal data we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your data at any time</li>
              <li>Opt-out of marketing communications</li>
              <li>Data portability — export your resume data</li>
            </ul>
          </section>

          <section className="legalSection">
            <h2>6. Cookies</h2>
            <p>We use essential cookies to maintain your session and authentication state. We do not use tracking or advertising cookies without your explicit consent.</p>
          </section>

          <section className="legalSection">
            <h2>7. Children&apos;s Privacy</h2>
            <p>Resumify AI is not directed at children under 13. We do not knowingly collect personal information from children under 13.</p>
          </section>

          <section className="legalSection">
            <h2>8. Contact Us</h2>
            <p>For any privacy-related questions or requests, please contact us at:</p>
            <p><strong>Email:</strong> privacy@resumify.ai</p>
            <p><strong>Address:</strong> Resumify AI, India</p>
          </section>
        </div>
      </div>
    </div>
  );
}
