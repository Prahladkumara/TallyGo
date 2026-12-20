"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setupError, setSetupError] = useState("");
  const [redirectError, setRedirectError] = useState("");

  useEffect(() => {
    let unsubscribe;
    try {
      const auth = getFirebaseAuth();
      unsubscribe = onAuthStateChanged(
        auth,
        (nextUser) => {
          setUser(nextUser);
          setLoading(false);
          setSetupError("");
        },
        (error) => {
          setSetupError(error.message);
          setLoading(false);
        }
      );
      getRedirectResult(auth)
        .then((result) => {
          if (result?.user) setUser(result.user);
        })
        .catch((error) => setRedirectError(error.message));
    } catch (error) {
      setSetupError(error.message);
      setLoading(false);
    }

    return () => unsubscribe?.();
  }, []);

  const signUp = useCallback(async (email, password) => {
    const credential = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
    setUser(credential.user);
    return credential;
  }, []);

  const signIn = useCallback(async (email, password) => {
    const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
    setUser(credential.user);
    return credential;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const credential = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
    setUser(credential.user);
    return credential;
  }, []);

  const logOut = useCallback(async () => {
    await signOut(getFirebaseAuth());
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    setupError,
    redirectError,
    signUp,
    signIn,
    signInWithGoogle,
    logOut,
  }), [user, loading, setupError, redirectError, signUp, signIn, signInWithGoogle, logOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
