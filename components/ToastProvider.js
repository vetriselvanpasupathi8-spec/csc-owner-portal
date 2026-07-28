"use client";

import React, { useCallback, useRef, useState } from "react";
import Toast from "./Toast";

export const ToastContext = React.createContext();

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState({
    show: false,
    title: "",
    message: "",
    isError: false,
  });
  const timeoutRef = useRef(null);

  const closeToast = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setToast({ show: false, title: "", message: "", isError: false });
  }, []);

  const showToast = useCallback((title, message, isError = false) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setToast({ show: true, title, message, isError });
    timeoutRef.current = setTimeout(() => {
      closeToast();
    }, 3000);
  }, [closeToast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast.show && (
        <Toast
          title={toast.title}
          message={toast.message}
          isError={toast.isError}
          onClose={closeToast}
        />
      )}
    </ToastContext.Provider>
  );
};