export const unwrap = (response) => response.data;

export const extractErrorMessage = (error) => {
  const errorDetails = error?.response?.data?.errors;

  if (Array.isArray(errorDetails) && errorDetails.length > 0) {
    return errorDetails[0];
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  return error.message || "Something went wrong";
};
