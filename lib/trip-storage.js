import { get, onValue, ref, remove, runTransaction, set, update } from "firebase/database";
import { getFirebaseDatabase } from "@/lib/firebase";

const LEGACY_STORAGE_KEYS = ["trekledger:trips"];
const USER_STORAGE_PREFIX = "trekledger:trips:";

function tripsRef(userId) {
  if (!userId) throw new Error("You must be signed in to access trip data.");
  return ref(getFirebaseDatabase(), `users/${userId}/trips`);
}

function normalizeExpenses(expenses) {
  const savedExpenses = Array.isArray(expenses)
    ? expenses
    : expenses && typeof expenses === "object"
      ? Object.values(expenses)
      : [];
  return savedExpenses.sort((a, b) => b.date.localeCompare(a.date));
}

function tripsToDatabase(trips) {
  return Object.fromEntries(
    trips.map((trip) => [
      trip._id,
      {
        ...trip,
        expenses: Object.fromEntries(
          normalizeExpenses(trip.expenses).map((expense) => [expense._id, expense]),
        ),
      },
    ]),
  );
}

function tripsFromDatabase(savedTrips) {
  return Object.values(savedTrips || {}).map((trip) => ({
    ...trip,
    expenses: normalizeExpenses(trip.expenses),
  }));
}

function readLegacyTrips(userId) {
  const scopedKey = `${USER_STORAGE_PREFIX}${encodeURIComponent(userId)}`;
  const storageKeys = [scopedKey, ...LEGACY_STORAGE_KEYS];
  for (const key of storageKeys) {
    const saved = window.localStorage.getItem(key);
    if (!saved) continue;
    try {
      const trips = JSON.parse(saved);
      if (!Array.isArray(trips)) throw new Error("Saved trip data is invalid.");
      return { key, trips };
    } catch (error) {
      throw new Error(`Could not read saved trips: ${error.message}`);
    }
  }
  return null;
}

async function ensureTripsMigrated(userId) {
  const databaseTrips = tripsRef(userId);
  const snapshot = await get(databaseTrips);
  if (snapshot.exists()) return;

  const legacyData = readLegacyTrips(userId);
  if (!legacyData?.trips.length) return;

  const result = await runTransaction(
    databaseTrips,
    (currentTrips) => currentTrips || tripsToDatabase(legacyData.trips),
    { applyLocally: false },
  );
  if (result.committed) window.localStorage.removeItem(legacyData.key);
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export async function getTrips(userId) {
  await ensureTripsMigrated(userId);
  const snapshot = await get(tripsRef(userId));
  return tripsFromDatabase(snapshot.val())
    .map(({ expenses, ...trip }) => ({
      ...trip,
      expenseCount: expenses.length,
      totalSpent: round2(expenses.reduce((total, expense) => total + expense.totalAmount, 0)),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getTrip(id, userId) {
  await ensureTripsMigrated(userId);
  const snapshot = await get(ref(getFirebaseDatabase(), `users/${userId}/trips/${id}`));
  const savedTrip = snapshot.val();
  if (!savedTrip) throw new Error("Trip not found");
  const { expenses, ...tripDetails } = savedTrip;
  return { trip: tripDetails, expenses: normalizeExpenses(expenses) };
}

export function subscribeTrips(userId, onTrips, onError) {
  let active = true;
  let unsubscribe = () => {};

  ensureTripsMigrated(userId)
    .then(() => {
      if (!active) return;
      unsubscribe = onValue(
        tripsRef(userId),
        (snapshot) => onTrips(tripsFromDatabase(snapshot.val())),
        onError,
      );
    })
    .catch((error) => {
      if (active) onError(error);
    });

  return () => {
    active = false;
    unsubscribe();
  };
}

export function subscribeTrip(id, userId, onTrip, onError) {
  let active = true;
  let unsubscribe = () => {};

  ensureTripsMigrated(userId)
    .then(() => {
      if (!active) return;
      unsubscribe = onValue(
        ref(getFirebaseDatabase(), `users/${userId}/trips/${id}`),
        (snapshot) => {
          const savedTrip = snapshot.val();
          if (!savedTrip) {
            onError(new Error("Trip not found"));
            return;
          }
          const { expenses, ...trip } = savedTrip;
          onTrip({ trip, expenses: normalizeExpenses(expenses) });
        },
        onError,
      );
    })
    .catch((error) => {
      if (active) onError(error);
    });

  return () => {
    active = false;
    unsubscribe();
  };
}

export async function createTrip({ title, currency, members }, userId) {
  const cleanTitle = String(title || "").trim();
  const cleanMembers = Array.isArray(members)
    ? [...new Set(members.map((member) => String(member).trim()).filter(Boolean))]
    : [];
  if (!cleanTitle) throw new Error("Trip title is required");
  if (!cleanMembers.length) throw new Error("Add at least one member");

  const trip = {
    _id: crypto.randomUUID(),
    title: cleanTitle,
    currency: String(currency || "INR").trim() || "INR",
    members: cleanMembers,
    isActive: false,
    createdAt: new Date().toISOString(),
    expenses: {},
  };
  await set(ref(getFirebaseDatabase(), `users/${userId}/trips/${trip._id}`), trip);
  return { ...trip, expenses: [] };
}

export async function setTripActive(id, isActive, userId) {
  const snapshot = await get(tripsRef(userId));
  const trips = snapshot.val() || {};
  if (!trips[id]) throw new Error("Trip not found");
  const updates = Object.fromEntries(
    Object.keys(trips).map((tripId) => [
      `${tripId}/isActive`,
      tripId === id && isActive,
    ]),
  );
  await update(tripsRef(userId), updates);
  return (await getTrip(id, userId)).trip;
}

export async function deleteTrip(id, userId) {
  const tripRef = ref(getFirebaseDatabase(), `users/${userId}/trips/${id}`);
  const snapshot = await get(tripRef);
  if (!snapshot.exists()) throw new Error("Trip not found");
  await remove(tripRef);
}

export async function createExpense(tripId, input, userId) {
  const { trip } = await getTrip(tripId, userId);

  const description = String(input.description || "").trim();
  const totalAmount = Number(input.totalAmount);
  const paidBy = String(input.paidBy || "").trim();
  const splitType = input.splitType || "EQUAL";
  if (!description) throw new Error("Description is required");
  if (!Number.isFinite(totalAmount) || totalAmount <= 0) throw new Error("Total amount must be greater than zero");
  if (!trip.members.includes(paidBy)) throw new Error("Payer must be a trip member");
  if (!["EQUAL", "EXACT", "PERCENTAGE"].includes(splitType)) throw new Error("Invalid split type");

  let splits = [];
  if (splitType === "EQUAL") {
    const selected = Array.isArray(input.selectedMembers)
      ? [...new Set(input.selectedMembers.filter((member) => trip.members.includes(member)))]
      : [];
    if (!selected.length) throw new Error("Select at least one member");
    const perMember = round2(totalAmount / selected.length);
    const difference = round2(totalAmount - round2(perMember * selected.length));
    splits = selected.map((member, index) => ({
      member,
      amountOwed: round2(index === 0 ? perMember + difference : perMember),
      percentage: round2(100 / selected.length),
    }));
  } else if (splitType === "EXACT") {
    splits = (Array.isArray(input.splits) ? input.splits : [])
      .map((split) => ({
        member: String(split.member || "").trim(),
        amountOwed: round2(Number(split.amountOwed || 0)),
        percentage: null,
      }))
      .filter((split) => split.member && split.amountOwed > 0);
    const sum = round2(splits.reduce((total, split) => total + split.amountOwed, 0));
    if (splits.some((split) => !trip.members.includes(split.member)) || Math.abs(sum - totalAmount) > 0.009) {
      throw new Error("Exact split amounts must equal the total amount and use trip members");
    }
  } else {
    splits = (Array.isArray(input.splits) ? input.splits : [])
      .map((split) => ({
        member: String(split.member || "").trim(),
        percentage: round2(Number(split.percentage || 0)),
        amountOwed: round2((totalAmount * Number(split.percentage || 0)) / 100),
      }))
      .filter((split) => split.member && split.percentage > 0);
    const sum = round2(splits.reduce((total, split) => total + split.percentage, 0));
    if (splits.some((split) => !trip.members.includes(split.member)) || Math.abs(sum - 100) > 0.01) {
      throw new Error("Percentages must total 100% and use trip members");
    }
  }

  const expense = {
    _id: crypto.randomUUID(),
    tripId,
    description,
    totalAmount: round2(totalAmount),
    paidBy,
    splitType,
    splits,
    date: new Date().toISOString(),
  };
  await set(
    ref(getFirebaseDatabase(), `users/${userId}/trips/${tripId}/expenses/${expense._id}`),
    expense,
  );
  return expense;
}

export async function deleteExpense(id, userId) {
  const snapshot = await get(tripsRef(userId));
  const trips = tripsFromDatabase(snapshot.val());
  const trip = trips.find((item) => item.expenses.some((expense) => expense._id === id));
  if (!trip) throw new Error("Expense not found");
  await remove(ref(getFirebaseDatabase(), `users/${userId}/trips/${trip._id}/expenses/${id}`));
}
