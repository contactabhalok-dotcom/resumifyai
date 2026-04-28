import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const data = Object.fromEntries(formData.entries());

    const {
      status,
      txnid,
      amount,
      productinfo,
      firstname,
      email,
      hash: receivedHash,
      key
    } = data;

    const merchantSalt = process.env.PAYU_MERCHANT_SALT;
    const merchantKey = process.env.PAYU_MERCHANT_KEY;

    if (!merchantSalt || !merchantKey) {
      throw new Error("PayU credentials not configured");
    }

    // Hash formula for response: salt|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key
    const hashString = `${merchantSalt}|${status}||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${merchantKey}`;
    const calculatedHash = crypto.createHash("sha512").update(hashString).digest("hex");

    if (calculatedHash !== receivedHash) {
      console.error("Invalid payment hash");
      return NextResponse.redirect(new URL("/payment/failure?reason=hash_mismatch", req.url), 303);
    }

    const adminSupabase = getSupabaseAdmin();

    if (status === "success") {
      // Update transaction status using Admin client to bypass RLS
      const { data: txn, error: txnError } = await adminSupabase
        .from("payment_transactions")
        .update({ status: "success" })
        .eq("txn_id", txnid)
        .select()
        .single();

      if (txnError) {
        console.error("Verification DB Error (Update Txn):", txnError);
        throw txnError;
      }

      // Update user subscription to 'pro'
      const { error: subError } = await adminSupabase
        .from("user_subscriptions")
        .update({ plan_type: "pro", updated_at: new Date().toISOString() })
        .eq("user_id", txn.user_id);

      if (subError) {
        console.error("Verification DB Error (Update Sub):", subError);
        throw subError;
      }

      return NextResponse.redirect(new URL("/payment/success", req.url), 303);
    } else {
      await adminSupabase
        .from("payment_transactions")
        .update({ status: "failure" })
        .eq("txn_id", txnid);

      return NextResponse.redirect(new URL("/payment/failure", req.url), 303);
    }
  } catch (error: any) {
    console.error("Payment verification error:", error);
    return NextResponse.redirect(new URL("/payment/failure?reason=error", req.url), 303);
  }
}
