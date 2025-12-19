const API_BASE_URL = "https://localhost:7192/api/Budget";

export interface CreateBudgetRequest {
  dailyBudget: number;
}

export interface BudgetResponse {
  id: number;
  dailyBudget: number;
  date: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

/* get all budget post*/
export const addBudget = async (
  data: CreateBudgetRequest
): Promise<BudgetResponse> => {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to add budget");
  }

  return response.json();
};

/*get all budgets*/
export const getBudgets = async (): Promise<BudgetResponse[]> => {
  const response = await fetch(API_BASE_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch budgets");
  }

  return response.json();
};

/* get daily budget*/
export const getDailyBudget = async (userId: string): Promise<number> => {
  const response = await fetch(
    `${API_BASE_URL}/daily/${userId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );    

  if (!response.ok) {
    throw new Error("Failed to fetch daily budget");
  }

  return response.json();
};
