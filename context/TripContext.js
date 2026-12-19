"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createExpense as saveExpense,
  createTrip as saveTrip,
  deleteExpense as removeExpense,
  deleteTrip as removeTrip,
  getTrip as readTrip,
  getTrips,
  subscribeTrip as subscribeStoredTrip,
  subscribeTrips,
  setTripActive as updateTripActive,
} from "@/lib/trip-storage";
import { useAuth } from "@/context/AuthContext";

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [error, setError] = useState("");

  const refreshTrips = useCallback(async () => {
    if (!user?.uid) {
      setTrips([]);
      setLoadingTrips(false);
      setError("");
      return;
    }
    setLoadingTrips(true);
    try {
      setTrips(await getTrips(user.uid));
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoadingTrips(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) {
      setTrips([]);
      setLoadingTrips(false);
      setError("");
      return undefined;
    }
    setLoadingTrips(true);
    return subscribeTrips(user.uid, (updatedTrips) => {
      setTrips(updatedTrips
        .map(({ expenses, ...trip }) => ({
          ...trip,
          expenseCount: expenses.length,
          totalSpent: Math.round((expenses.reduce((total, expense) => total + expense.totalAmount, 0) + Number.EPSILON) * 100) / 100,
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      setError("");
      setLoadingTrips(false);
    }, (loadError) => {
      setError(loadError.message);
      setLoadingTrips(false);
    });
  }, [user?.uid]);

  const createTrip = useCallback(async (input) => {
    const trip = await saveTrip(input, user?.uid);
    await refreshTrips();
    return trip;
  }, [refreshTrips, user?.uid]);

  const createExpense = useCallback(async (tripId, input) => {
    const expense = await saveExpense(tripId, input, user?.uid);
    await refreshTrips();
    return expense;
  }, [refreshTrips, user?.uid]);

  const deleteExpense = useCallback(async (expenseId) => {
    await removeExpense(expenseId, user?.uid);
    await refreshTrips();
  }, [refreshTrips, user?.uid]);

  const deleteTrip = useCallback(async (tripId) => {
    await removeTrip(tripId, user?.uid);
    await refreshTrips();
  }, [refreshTrips, user?.uid]);

  const setTripActive = useCallback(async (tripId, isActive) => {
    const trip = await updateTripActive(tripId, isActive, user?.uid);
    await refreshTrips();
    return trip;
  }, [refreshTrips, user?.uid]);

  const getTrip = useCallback((tripId) => readTrip(tripId, user?.uid), [user?.uid]);
  const subscribeTrip = useCallback(
    (tripId, onTrip, onError) => subscribeStoredTrip(tripId, user?.uid, onTrip, onError),
    [user?.uid],
  );

  const value = useMemo(() => ({
    trips,
    activeTrip: trips.find((trip) => trip.isActive) || null,
    loadingTrips,
    error,
    refreshTrips,
    createTrip,
    getTrip,
    subscribeTrip,
    createExpense,
    deleteExpense,
    deleteTrip,
    setTripActive,
  }), [trips, loadingTrips, error, refreshTrips, createTrip, getTrip, subscribeTrip, createExpense, deleteExpense, deleteTrip, setTripActive]);

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrips() {
  const context = useContext(TripContext);
  if (!context) throw new Error("useTrips must be used within a TripProvider");
  return context;
}
