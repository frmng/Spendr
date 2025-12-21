// expense.ts
const API_URL = "https://localhost:7192/api/Expense";

export interface CreateExpenseData {
  userId: string;
  amount: number;
  category: string;
  date: string;
  note?: string;
}

export interface Expense {
  id: number;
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

// function to fetch expenses for a user
export const getExpenses = async (userId: string): Promise<Expense[]> => {
  const res = await fetch(`${API_URL}/${userId}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch expenses");

  return res.json();
};

// function to update an expense by id

export interface UpdateExpenseData {
  id: number
  amount: number
  category: string
  date: string
  note?: string
}


export const updateExpense = async (data: UpdateExpenseData) => {
  const res = await fetch(
    `https://localhost:7192/api/Expense/${data.id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(data),
    }
  )

  if (!res.ok) throw new Error("Failed to update expense")

  return res.json()
}

//for deleting an expense by id
export const deleteExpense = async (id: number) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Failed to delete expense");
  }

  return res.json();
};
