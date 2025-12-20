// expense.ts
const API_URL = "https://localhost:7192/api/Expense";

export interface CreateExpenseData {
  userId: string;
  amount: number;
  category: string;
  date: string;
  note?: string;
}

export const addExpense = async (data: CreateExpenseData) => {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Failed to add expense");

  return res.json();
};
