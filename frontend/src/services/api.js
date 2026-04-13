const API_BASE_URL = "http://127.0.0.1:8000/api";

export async function predictTraffic(payload) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Backend request failed. Make sure FastAPI is running.");
  }

  return response.json();
}

