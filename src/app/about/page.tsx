import type { Metadata } from "next";
import "../legal.css";

export const metadata: Metadata = {
  title: "About Us | Resumify AI",
  description: "Learn about the mission and team behind Resumify AI — the world's first voice-powered AI resume builder designed for the modern job seeker.",
};

export default function About() {
  return (
    <div className="legalPage">
      <div className="legalContainer">
        <div className="legalHeader">
          <span className="legalBadge">Company</span>
          <h1>About Resumify AI</h1>
          <p className="legalSubtitle">Empowering job seekers through conversational AI</p>
        </div>

        <div className="legalContent">
          <section className="legalSection">
            <h2>Our Mission</h2>
            <p>
              At Resumify AI, our mission is to level the playing field for job seekers everywhere. 
              We believe that your background and experience shouldn't be hidden behind complex resume templates 
              or difficult-to-use software. By using the power of voice and artificial intelligence, 
              we're making professional resume creation accessible to everyone, regardless of their technical skills.
            </p>
          </section>

          <section className="legalSection">
            <h2>Why Voice?</h2>
            <p>
              Traditional resume builders are tedious. They require you to fill out dozens of forms and 
              struggle with formatting. We realized that people are best at telling their story through 
              conversation. By simply speaking to our AI, you can share your achievements, skills, 
              and experience in a natural way, while our AI handles the professional phrasing and ATS optimization.
            </p>
          </section>

          <section className="legalSection">
            <h2>Our Technology</h2>
            <p>
              Resumify AI leverages state-of-the-art Large Language Models (LLMs) and advanced speech-to-text 
              technology. Our systems are specifically trained to understand professional contexts in 
              Hindi, English, and Hinglish, ensuring that your unique career journey is captured 
              accurately and presented professionally.
            </p>
          </section>

          <section className="legalSection">
            <h2>Made for India</h2>
            <p>
              We are proud to be building for the next generation of Indian talent. 
              Whether you're a fresher looking for your first job or a seasoned professional 
              transitioning careers, Resumify AI is designed to understand your local context and 
              help you succeed in the competitive Indian job market.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
