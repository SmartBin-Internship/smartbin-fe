export const getAuthToken = (): string | null => {
  return (
    localStorage.getItem("accessToken") || sessionStorage.getItem("accessToken")
  );
};

export const clearAuthTokens = () => {
  localStorage.removeItem("accessToken");
  sessionStorage.removeItem("accessToken");
};
