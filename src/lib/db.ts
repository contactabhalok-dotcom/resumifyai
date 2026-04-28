import { supabase } from "./supabase";

export const saveResume = async (userId: string, resumeData: any) => {
  try {
    const { data, error } = await supabase
      .from("resumes")
      .upsert({
        user_id: userId,
        data: resumeData,
        updated_at: new Date().toISOString(),
      })
      .select();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error("Error saving resume:", error.message || error, error.details || "");
    throw error;
  }
};

export const getUserResumes = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("resumes")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching resumes:", error);
    throw error;
  }
};

export const updateResume = async (resumeId: string, resumeData: any) => {
  try {
    const { data, error } = await supabase
      .from("resumes")
      .update({
        data: resumeData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", resumeId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error("Error updating resume:", error.message || error);
    throw error;
  }
};

export const getUserSubscription = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("user_subscriptions")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error: any) {
    console.error("Error fetching subscription:", error.message || error);
    return null;
  }
};

/**
 * NOTE: If you get RLS error (42501), you need to enable 'Insert' and 'Select' 
 * policies for the 'anon' role on the 'user_subscriptions' table in your 
 * Supabase Dashboard, or move this logic to a server-side API route using 
 * the Service Role key.
 */
export const ensureSubscription = async (userId: string) => {
  try {
    const sub = await getUserSubscription(userId);
    if (sub) return sub;

    // Try to create a free plan if none exists
    const { data, error } = await supabase
      .from("user_subscriptions")
      .insert({ user_id: userId, plan_type: "free" })
      .select()
      .maybeSingle();
    
    if (error) {
      // If RLS blocks the insert (Error 42501), we default to free plan in-memory
      if (error.code === "42501") {
        console.warn("RLS prevents creating subscription in DB. Defaulting to in-memory free plan.");
        return { user_id: userId, plan_type: "free" };
      }
      throw error;
    }
    
    return data || { user_id: userId, plan_type: "free" };
  } catch (error: any) {
    console.error("Subscription system error:", error.message || error);
    return { user_id: userId, plan_type: "free" };
  }
};

export const updateSubscription = async (userId: string, planType: string) => {
  try {
    const { data, error } = await supabase
      .from("user_subscriptions")
      .update({ plan_type: planType, updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error updating subscription:", error);
    throw error;
  }
};

