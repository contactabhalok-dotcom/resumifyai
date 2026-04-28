import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#020617", color: "white", padding: "20px", textAlign: "center" }}>
      <div style={{ maxWidth: "400px", padding: "40px", background: "rgba(255,255,255,0.05)", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.1)" }}>
        <CheckCircle2 size={64} color="#10b981" style={{ marginBottom: "24px" }} />
        <h1 style={{ fontSize: "2rem", marginBottom: "16px" }}>Payment Successful!</h1>
        <p style={{ color: "#94a3b8", marginBottom: "32px" }}>Your account has been upgraded to the Pro plan. You now have unlimited resume generation.</p>
        <Link href="/" style={{ display: "block", background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "white", padding: "14px", borderRadius: "12px", textDecoration: "none", fontWeight: "bold" }}>
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
