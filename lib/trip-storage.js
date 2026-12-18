const STORAGE_KEY = "trekledger:trips";
const DATABASE_URL = "https://tallygo-f6665-default-rtdb.firebaseio.com";

function databaseUrl(path) {
  return `${DATABASE_URL}/${path}.json`;
}

async function readDatabase(path) {
  const response = await fetch(databaseUrl(path));
  const responseText = await response.text();
  let result = null;
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error("Firebase returned an invalid response.");
    }
  }
  if (!response.ok) {
    throw new Error(result?.error || `Firebase request failed (${response.status}).`);
  }
  return result;
}

async function writeDatabase(path, method, value) {
  const response = await fetch(databaseUrl(path), {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  const responseText = await response.text();
  let result = null;
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error("Firebase returned an invalid response.");
    }
  }
  if (!response.ok) {
    throw new Error(result?.error || `Firebase request failed (${response.status}).`);
  }
  return result;
}

function subscribeDatabase(path, onValue, onError) {
  const source = new EventSource(databaseUrl(path));
  let closed = false;
  const refresh = async () => {
    try {
      const value = await readDatabase(path);
      if (!closed) onValue(value);
    } catch (error) {
      if (!closed) onError(error);
    }
  };
  const fail = (event) => {
    let message = "Firebase Realtime Database subscription failed.";
    try {
      message = JSON.parse(event.data).error || message;
    } catch {
      // Use the generic message when Firebase doesn't provide a JSON error.
    }
    source.close();
    if (!closed) onError(new Error(message));
  };
  source.addEventListener("put", refresh);
  source.addEventListener("patch", refresh);
  source.addEventListener("cancel", fail);
  source.addEventListener("auth_revoked", fail);
  source.onerror = () => {
    if (!closed && source.readyState === EventSource.CLOSED) {
      onError(new Error("Firebase Realtime Database connection closed."));
    }
  };
  return () => {
    closed = true;
    source.close();
  };
}

function readLegacyTrips() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  try {
    const trips = JSON.parse(saved);
    if (!Array.isArray(trips)) throw new Error("Saved trip data is invalid.");
    return trips;
  } catch (error) {
    throw new Error(`Could not read saved trips: ${error.message}`);
  }
}

function normalizeExpenses(expenses) {
  const savedExpenses = Array.isArray(expenses)
    ? expenses
    : expenses && typeof expenses === "object"
      ? Object.values(expenses)
      : [];
  return savedExpenses.sort((a, b) => b.date.localeCompare(a.date));
}

function normalizeTrip(trip) {
  return { ...trip, expenses: normalizeExpenses(trip.expenses) };
}

function tripsToDatabase(trips) {
  return Object.fromEntries(
    trips.map((trip) => [
      trip._id,
      { ...trip, expenses: Object.fromEntries(normalizeExpenses(trip.expenses).map((expense) => [expense._id, expense])) },
    ]),
  );
}

function tripsFromSnapshot(snapshot) {
  const savedTrips = snapshot.val() || {};
  return Object.values(savedTrips).map(normalizeTrip);
}

export function subscribeTrips(onTrips, onError) {
  let cancelled = false;
  let unsubscribe = () => {};

  readDatabase("trips")
    .then(async (savedTrips) => {
      if (!savedTrips) {
        const legacyTrips = readLegacyTrips();
        if (legacyTrips.length) {
          await writeDatabase("trips", "PUT", tripsToDatabase(legacyTrips));
          window.localStorage.removeItem(STORAGE_KEY);
        } else {
          onTrips([]);
        }
      }

      if (!cancelled) {
        unsubscribe = subscribeDatabase("trips", (updatedTrips) => onTrips(tripsFromSnapshot(updatedTrips)), onError);
      }
    })
    .catch(onError);

  return () => {
    cancelled = true;
    unsubscribe();
  };
}

export function subscribeTrip(id, onTrip, onError) {
  return subscribeDatabase(`trips/${id}`, (savedTrip) => {
      if (!savedTrip) {
        onError(new Error("Trip not found"));
        return;
      }
      const { expenses, ...trip } = normalizeTrip(savedTrip);
      onTrip({ trip, expenses });
    }, onError);
}

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export async function getTrips() {
  const savedTrips = await readDatabase("trips");
  return tripsFromSnapshot(savedTrips)
    .map(({ expenses, ...trip }) => ({
      ...trip,
      expenseCount: expenses.length,
      totalSpent: round2(expenses.reduce((total, expense) => total + expense.totalAmount, 0)),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getTrip(id) {
  const savedTrip = await readDatabase(`trips/${id}`);
  if (!savedTrip) throw new Error("Trip not found");
  const { expenses, ...tripDetails } = normalizeTrip(savedTrip);
  return { trip: tripDetails, expenses };
}

export async function createTrip({ title, currency, members }) {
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
  await writeDatabase(`trips/${trip._id}`, "PUT", trip);
  return { ...trip, expenses: [] };
}

export async function setTripActive(id, isActive) {
  const trips = await readDatabase("trips") || {};
  if (!trips[id]) throw new Error("Trip not found");
  const updates = Object.fromEntries(
    Object.entries(trips).map(([tripId, trip]) => [
      `${tripId}/isActive`,
      tripId === id && isActive,
    ]),
  );
  await writeDatabase("trips", "PATCH", updates);
  return (await getTrip(id)).trip;
}

export async function deleteTrip(id) {
  const savedTrip = await readDatabase(`trips/${id}`);
  if (!savedTrip) throw new Error("Trip not found");
  await writeDatabase(`trips/${id}`, "DELETE", null);
}

export async function createExpense(tripId, input) {
  const { trip } = await getTrip(tripId);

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
  await writeDatabase(`trips/${tripId}/expenses/${expense._id}`, "PUT", expense);
  return expense;
}

export async function deleteExpense(id) {
  const trips = await readDatabase("trips") || {};
  const tripEntry = Object.entries(trips).find(([, trip]) =>
    normalizeExpenses(trip.expenses).some((expense) => expense._id === id),
  );
  if (!tripEntry) throw new Error("Expense not found");
  await writeDatabase(`trips/${tripEntry[0]}/expenses/${id}`, "DELETE", null);
}
