/**
 * NEXORA Authentication Service
 * Supports Supabase Auth & persistent standalone local authentication engine fallback.
 */
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

// Storage keys for standalone auth
const USERS_STORAGE_KEY = "nexora_registered_users_v1";
const SESSION_STORAGE_KEY = "nexora_active_session_v1";

// Pre-seeded default demo user
const DEMO_USER = {
  id: "usr_demo_789",
  email: "demo@nexora.io",
  password: "nexora123",
  fullName: "Alex Chen (Demo User)",
  createdAt: new Date().toISOString(),
};

// Helper: Get users array from LocalStorage
function getLocalUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      const initialUsers = [DEMO_USER];
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialUsers));
      return initialUsers;
    }
    return JSON.parse(raw);
  } catch {
    return [DEMO_USER];
  }
}

// Helper: Save users array
function saveLocalUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (err) {
    console.error("Failed to save local users:", err);
  }
}

// Helper: Get active session user
export function getActiveSession() {
  if (supabase) {
    // Supabase session handling is handled via listener
  }
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Helper: Set active session
function setActiveSession(user) {
  try {
    if (user) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch (err) {
    console.error("Session storage error:", err);
  }
}

/**
 * Sign Up User
 */
export async function signUpUser({ email, password, fullName }) {
  // Validate fields
  if (!email || !email.includes("@")) {
    return { success: false, error: "Please enter a valid email address." };
  }
  if (!password || password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters long." };
  }
  if (!fullName || fullName.trim().length === 0) {
    return { success: false, error: "Please enter your full name." };
  }

  // 1. Try Supabase Auth if available
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;
      if (data?.user) {
        const userObj = {
          id: data.user.id,
          email: data.user.email,
          fullName,
          avatarInitials: getInitials(fullName),
        };
        setActiveSession(userObj);
        return { success: true, user: userObj, message: "Account created successfully!" };
      }
    } catch (sbErr) {
      console.warn("Supabase auth failed, trying local engine:", sbErr.message);
    }
  }

  // 2. Standalone Fallback Auth Engine
  const users = getLocalUsers();
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (existing) {
    return { success: false, error: "An account with this email already exists. Please log in." };
  }

  const newUser = {
    id: `usr_${Date.now()}`,
    email: email.trim().toLowerCase(),
    password: password, // In production, hashed on server
    fullName: fullName.trim(),
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  saveLocalUsers(users);

  const sessionUser = {
    id: newUser.id,
    email: newUser.email,
    fullName: newUser.fullName,
    avatarInitials: getInitials(newUser.fullName),
  };

  setActiveSession(sessionUser);

  return {
    success: true,
    user: sessionUser,
    message: "Registration successful! You are now logged in.",
  };
}

/**
 * Sign In User
 */
export async function signInUser({ email, password }) {
  if (!email || !password) {
    return { success: false, error: "Please enter both email and password." };
  }

  // 1. Try Supabase Auth if available
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (data?.user) {
        const fullName = data.user.user_metadata?.full_name || email.split("@")[0];
        const userObj = {
          id: data.user.id,
          email: data.user.email,
          fullName,
          avatarInitials: getInitials(fullName),
        };
        setActiveSession(userObj);
        return { success: true, user: userObj, message: "Welcome back!" };
      }
    } catch (sbErr) {
      console.warn("Supabase login failed, using local engine:", sbErr.message);
    }
  }

  // 2. Standalone Fallback Auth Engine
  const users = getLocalUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return { success: false, error: "Invalid email or password. Please try again." };
  }

  const sessionUser = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarInitials: getInitials(user.fullName),
  };

  setActiveSession(sessionUser);

  return {
    success: true,
    user: sessionUser,
    message: `Welcome back, ${user.fullName}!`,
  };
}

/**
 * Sign Out User
 */
export async function signOutUser() {
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Supabase signout error:", err.message);
    }
  }
  setActiveSession(null);
  return { success: true };
}

/**
 * Helper to compute user avatar initials
 */
export function getInitials(name) {
  if (!name) return "NX";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
