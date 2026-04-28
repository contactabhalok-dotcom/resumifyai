import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { userId, amount, productInfo, firstName, email } = await req.json();

    if (!userId || !amount || !productInfo || !firstName || !email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const merchantKey = process.env.PAYU_MERCHANT_KEY;
    const merchantSalt = process.env.PAYU_MERCHANT_SALT;
    const txnId = `txn_${Date.now()}`;

    if (!merchantKey || !merchantSalt) {
      return NextResponse.json({ error: "PayU credentials not configured" }, { status: 500 });
    }

    // Hash formula: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||salt
    const hashString = `${merchantKey}|${txnId}|${amount}|${productInfo}|${firstName}|${email}|||||||||||${merchantSalt}`;
    const hash = crypto.createHash("sha512").update(hashString).digest("hex");

    // Log transaction in database using Admin client to bypass RLS
    const adminSupabase = getSupabaseAdmin();
    const { error } = await adminSupabase.from("payment_transactions").insert({
      user_id: userId,
      txn_id: txnId,
      amount: parseFloat(amount),
      status: "pending",
    });

    if (error) {
      console.error("Database error during payment creation:", error);
      // If it's an RLS error and we don't have the service key, explain it
      if (error.code === "42501") {
        throw new Error("RLS error: Please add SUPABASE_SERVICE_ROLE_KEY to .env.local or enable 'anon' inserts for payment_transactions.");
      }
      throw error;
    }

    return NextResponse.json({
      hash,
      txnId,
      merchantKey,
      action: process.env.NEXT_PUBLIC_PAYU_ENV === "production" 
        ? "https://secure.payu.in/_payment" 
        : "https://test.payu.in/_payment"
    });
  } catch (error: any) {
    console.error("Payment creation error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
