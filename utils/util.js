import axios from "./axios";

export function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function ucFirst(str) {
  if (typeof str !== "string" || str.length === 0) {
    return "";
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function upload(file) {
  const formData = new FormData();
  formData.append("artifact", file);
  formData.append("isPublic", true);

  return new Promise(async (resolve, reject) => {
    try {
      const response = await axios.post("/upload/admin", formData, {
        headers: {
          "Content-Type": undefined, // Let browser set multipart/form-data with boundary
        },
      });
      if (response.data && response.data.success) {
        resolve(response.data.data.path);
      } else {
        console.error("Upload failed - server response:", response.data);
        reject(response.data?.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      console.error("Upload error response:", error.response?.data);
      reject(error.response?.data?.message || error.message || "Upload failed");
    }
  });
}

export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

export const validateEmail = (email) => {
  const re = /\S+@\S+\.\S+/;
  return re.test(email);
};

export const validateMobileNumber = (mobileNumber) => {
  const re = /^\d{10}$/;
  return re.test(mobileNumber);
};

// Authentication utilities
export const isAuthenticated = () => {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");
  return !!(token && user);
};

export const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Error parsing stored user:", error);
    return null;
  }
};

export const getStoredToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
};

export const clearAuthStorage = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const validatePassword = (password) => {
  // At least 6 characters
  return password && password.length >= 6;
};

export const validateUsername = (username) => {
  // At least 3 characters, alphanumeric with optional underscore/dash
  const re = /^[a-zA-Z0-9_-]{3,}$/;
  return re.test(username);
};
