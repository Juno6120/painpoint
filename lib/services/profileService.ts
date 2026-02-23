import { supabase } from "@/lib/supabaseClient";

export interface ProfileData {
  username: string;
  display_name: string;
}

/**
 * Handles user sign up and checks for existing accounts.
 * If the email is already taken, it throws a manual error so the
 * UI can display a custom "User already exists" notification.
 */
export const signUpWithProfile = async (
  email: string,
  password: string,
  metadata: ProfileData,
) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
    },
  });

  // 1. Handle actual Supabase errors (like weak passwords or network issues)
  if (error) throw error;

  // 2. Handle existing users: Supabase returns a user object but with
  // an empty or missing identities array if the email is already registered.
  if (
    data?.user &&
    (!data.user.identities || data.user.identities.length === 0)
  ) {
    throw new Error(
      "This email is already registered. Please sign in instead.",
    );
  }

  return data;
};

/**
 * Allows manual profile updates, ensuring the user is authenticated.
 */
export const upsertProfile = async (profile: ProfileData) => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in to save a profile.");
  }

  // links the auth ID to the profiles table
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    username: profile.username,
    display_name: profile.display_name,
    updated_at: new Date().toISOString(),
  });

  if (error) throw error;

  return { success: true };
};
