import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentFailurePage({ searchParams }: { searchParams: { reason?: string } }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#020617", color: "white", padding: "20px", textAlign: "center" }}>
      <div style={{ maxWidth: "400px", padding: "40px", background: "rgba(255,255,255,0.05)", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.1)" }}>
        <XCircle size={64} color="#ef4444" style={{ marginBottom: "24px" }} />
        <h1 style={{ fontSize: "2rem", marginBottom: "16px" }}>Payment Failed</h1>
        <p style={{ color: "#94a3b8", marginBottom: "32px" }}>
          {searchParams.reason === "hash_mismatch" 
            ? "Verification failed. Please contact support." 
            : "Something went wrong during the transaction. Please try again."}
        </p>
        <Link href="/" style={{ display: "block", background: "rgba(255,255,255,0.1)", color: "white", padding: "14px", borderRadius: "12px", textDecoration: "none", fontWeight: "bold", border: "1px solid rgba(255,255,255,0.1)" }}>
          Try Again
        </Link>
      </div>
    </div>
  );
}
