import { Navigate } from 'react-router-dom';
import { getAuthToken } from '../utils/auth'; 
import { useUser } from '../contexts/UserContext'; 

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useUser(); 
  const isAuthenticated = !!getAuthToken();


  if (loading) return null; 

 
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};