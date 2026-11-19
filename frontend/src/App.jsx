import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client';
import { apolloClient } from './apolloClient';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import Home from './pages/Home';
import Login from './auth/Login';
import ClienteCatalogo from './pages/ClienteCatalogo';
import ClientePedidos from './pages/ClientePedidos';
import RestauranteMenu from './pages/RestauranteMenu';
import RestaurantePedidos from './pages/RestaurantePedidos';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <ApolloProvider client={apolloClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/cliente"
              element={
                <ProtectedRoute roles={['cliente', 'admin']}>
                  <ClienteCatalogo />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cliente/pedidos"
              element={
                <ProtectedRoute roles={['cliente', 'admin']}>
                  <ClientePedidos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurante"
              element={
                <ProtectedRoute roles={['restaurante', 'admin']}>
                  <RestauranteMenu />
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurante/pedidos"
              element={
                <ProtectedRoute roles={['restaurante', 'admin']}>
                  <RestaurantePedidos />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ApolloProvider>
  );
}
