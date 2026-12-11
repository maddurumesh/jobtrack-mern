
const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000"
}/api/applications`;

// Common function for API requests
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  // Read response safely
  const responseText = await response.text();

  let result = {};

  // Convert response text into JSON
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(
        `Server returned an invalid response (${response.status}).`
      );
    }
  }

  // Handle API errors
  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || `Request failed with status ${response.status}`
    );
  }

  return result;
}

// Get all applications
export async function getApplications() {
  const result = await request(API_URL);
  return result.data ?? [];
}

// Create application
export async function createApplication(application) {
  const result = await request(API_URL, {
    method: "POST",
    body: JSON.stringify(application),
  });

  return result.data;
}

// Update application
export async function updateApplication(id, application) {
  const result = await request(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(application),
  });

  return result.data;
}

// Delete application
export async function deleteApplication(id) {
  return request(`${API_URL}/${id}`, {
    method: "DELETE",
  });
}
