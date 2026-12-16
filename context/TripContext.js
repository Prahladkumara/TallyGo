"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createExpense as saveExpense,
  createTrip as saveTrip,
  deleteExpense as removeExpense,
  deleteTrip as removeTrip,
  getTrip as readTrip,
  getTrips,
  setTripActive as updateTripActive,
} from "@/lib/trip-storage";
import { useAuth } from "@/context/AuthContext";

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [error, setError] = useState("");

  const refreshTrips = useCallback(() => {
    if (!user?.uid) {
      setTrips([]);
      setLoadingTrips(false);
      setError("");
      return;
    }
    setLoadingTrips(true);
    try {
      setTrips(getTrips(user.uid));
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoadingTrips(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) {
      refreshTrips();
      return undefined;
    }
    refreshTrips();
    window.addEventListener("storage", refreshTrips);
    return () => window.removeEventListener("storage", refreshTrips);
  }, [refreshTrips, user?.uid]);

  const createTrip = useCallback((input) => {
    const trip = saveTrip(input, user?.uid);
    refreshTrips();
    return trip;
  }, [refreshTrips, user?.uid]);

  const createExpense = useCallback((tripId, input) => {
    const expense = saveExpense(tripId, input, user?.uid);
    refreshTrips();
    return expense;
  }, [refreshTrips, user?.uid]);

  const deleteExpense = useCallback((expenseId) => {
    removeExpense(expenseId, user?.uid);
    refreshTrips();
  }, [refreshTrips, user?.uid]);

  const deleteTrip = useCallback((tripId) => {
    removeTrip(tripId, user?.uid);
    refreshTrips();
  }, [refreshTrips, user?.uid]);

  const setTripActive = useCallback((tripId, isActive) => {
    const trip = updateTripActive(tripId, isActive, user?.uid);
    refreshTrips();
    return trip;
  }, [refreshTrips, user?.uid]);

  const getTrip = useCallback((tripId) => readTrip(tripId, user?.uid), [user?.uid]);

  const value = useMemo(() => ({
    trips,
    activeTrip: trips.find((trip) => trip.isActive) || null,
    loadingTrips,
    error,
    refreshTrips,
    createTrip,
    getTrip,
    createExpense,
    deleteExpense,
    deleteTrip,
    setTripActive,
  }), [trips, loadingTrips, error, refreshTrips, createTrip, getTrip, createExpense, deleteExpense, deleteTrip, setTripActive]);

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrips() {
  const context = useContext(TripContext);
  if (!context) throw new Error("useTrips must be used within a TripProvider");
  return context;
}
