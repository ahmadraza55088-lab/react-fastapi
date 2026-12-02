import { toast } from "@heroui/react";

const defaultOptions = {
  timeout: 3000,
};

export const showToast = {
  success(message, options = {}) {
    toast.success(message, {
      description: message,
      ...defaultOptions,
      ...options,
    });
  },

  error(message, options = {}) {
    toast.danger(message, {
      description: message,
      ...defaultOptions,
      ...options,
    });
  },

  warning(message, options = {}) {
    toast.warning(message, {
      description: message,
      ...defaultOptions,
      ...options,
    });
  },

  info(message, options = {}) {
    toast.info(message, {
      description: message,
      ...defaultOptions,
      ...options,
    });
  },
};
