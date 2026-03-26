export const getErrorMessage = (error: unknown): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: string }; status?: number } }).response === "object"
  ) {
    const err = error as { response?: { data?: { message?: string }; status?: number } };
    const status = err.response?.status;
    const message = err.response?.data?.message;
    
    // Provide user-friendly messages for common HTTP status codes
    if (status === 403) {
      return formatAccessDeniedMessage(message);
    } else if (status === 401) {
      return "Your session has expired. Please log in again.";
    } else if (status === 404) {
      return "The requested resource was not found.";
    } else if (status === 500) {
      return "A server error occurred. Please try again later.";
    } else if (status === 413) {
      return "The file you're trying to upload is too large.";
    } else if (status === 422) {
      return "The data provided is invalid. Please check your input and try again.";
    }
    
    return message || "A network error occurred";
  }
  return error instanceof Error ? error.message : "An unknown error occurred";
};

// Format access denied messages to be more user-friendly
const formatAccessDeniedMessage = (originalMessage?: string): string => {
  if (!originalMessage) {
    return "You don't have permission to access this feature.";
  }

  // Extract required roles from the message if present
  const roleMatch = originalMessage.match(/Required roles?: (.+)/i);
  if (roleMatch) {
    const roles = roleMatch[1];
    return `This feature is only available to ${roles.toLowerCase()} users. Contact your administrator if you need access.`;
  }

  // Check for specific access patterns
  if (originalMessage.toLowerCase().includes('access denied')) {
    return "You don't have permission to perform this action. Contact your administrator if you need access.";
  }

  if (originalMessage.toLowerCase().includes('unauthorized')) {
    return "You are not authorized to access this feature. Please contact your administrator.";
  }

  // Return original message if no specific pattern is found
  return originalMessage;
};

// Enhanced error message for specific contexts
export const getContextualErrorMessage = (error: unknown, context?: string): string => {
  const baseMessage = getErrorMessage(error);
  
  // Add context-specific suggestions
  switch (context) {
    case 'upload':
      if (baseMessage.includes('permission')) {
        return `${baseMessage} Data upload requires appropriate user permissions.`;
      }
      if (baseMessage.includes('file')) {
        return `${baseMessage} Please ensure your file is in the correct format (Excel or CSV) and under 50MB.`;
      }
      break;
    case 'backup':
      if (baseMessage.includes('permission')) {
        return `${baseMessage} Database backup is restricted to administrators only.`;
      }
      break;
    case 'restore':
      if (baseMessage.includes('permission')) {
        return `${baseMessage} Database restore is restricted to administrators only.`;
      }
      break;
    case 'user-management':
      if (baseMessage.includes('permission')) {
        return `${baseMessage} User management requires administrator or manager privileges.`;
      }
      break;
  }
  
  return baseMessage;
};
