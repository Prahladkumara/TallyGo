"use client";

import { Calculator } from "lucide-react";

export default function CalculationView({ expenses, members, currency }) {
  const calculations = members.map((member) => {
    const paid = expenses
      .filter((expense) => expense.paidBy === member)
      .reduce((sum, expense) => sum + Number(expense.totalAmount || 0), 0);
    const owed = expenses.reduce((sum, expense) => {
      const split = (expense.splits || []).find((item) => item.member === member);
      return sum + Number(split?.amountOwed || 0);
    }, 0);
    return { member, paid, owed, balance: paid - owed };
  });

  if (!calculations.length) {
    return <div className="card text-center text-sm text-zinc-500">No calculation available.</div>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {calculations.map(({ member, paid, owed, balance }) => (
        <div key={member} className="card">
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-xl bg-zinc-100 p-2 text-zinc-700"><Calculator className="h-4 w-4" /></span>
            <span className="font-bold">{member}</span>
          </div>
          <p className="text-sm text-zinc-600">
            {currency} {paid.toFixed(2)} paid - {currency} {owed.toFixed(2)} owed
          </p>
          <p className={`mt-2 font-black ${balance >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            = {balance >= 0 ? "+" : "-"}{currency} {Math.abs(balance).toFixed(2)}
          </p>
        </div>
      ))}
    </div>
  );
}
