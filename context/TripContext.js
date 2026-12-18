"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createExpense as saveExpense,
  createTrip as saveTrip,
  deleteExpense as removeExpense,
  deleteTrip as removeTrip,
  getTrip as readTrip,
  getTrips,
  subscribeTrips,
  setTripActive as updateTripActive,
} from "@/lib/trip-storage";

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [error, setError] = useState("");

  const refreshTrips = useCallback(async () => {
    try {
      setTrips(await getTrips());
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoadingTrips(false);
    }
  }, []);

  useEffect(() => {
    return subscribeTrips((updatedTrips) => {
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
  }, []);

  const createTrip = useCallback(async (input) => {
    const trip = await saveTrip(input);
    await refreshTrips();
    return trip;
  }, [refreshTrips]);

  const createExpense = useCallback(async (tripId, input) => {
    const expense = await saveExpense(tripId, input);
    await refreshTrips();
    return expense;
  }, [refreshTrips]);

  const deleteExpense = useCallback(async (expenseId) => {
    await removeExpense(expenseId);
    await refreshTrips();
  }, [refreshTrips]);

  const deleteTrip = useCallback(async (tripId) => {
    await removeTrip(tripId);
    await refreshTrips();
  }, [refreshTrips]);

  const setTripActive = useCallback(async (tripId, isActive) => {
    const trip = await updateTripActive(tripId, isActive);
    await refreshTrips();
    return trip;
  }, [refreshTrips]);

  const value = useMemo(() => ({
    trips,
    activeTrip: trips.find((trip) => trip.isActive) || null,
    loadingTrips,
    error,
    refreshTrips,
    createTrip,
    getTrip: readTrip,
    createExpense,
    deleteExpense,
    deleteTrip,
    setTripActive,
  }), [trips, loadingTrips, error, refreshTrips, createTrip, createExpense, deleteExpense, deleteTrip, setTripActive]);

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrips() {
  const context = useContext(TripContext);
  if (!context) throw new Error("useTrips must be used within a TripProvider");
  return context;
}
