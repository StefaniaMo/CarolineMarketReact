import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import CreateProduct from './pages/CreateProduct';
import Users from './pages/Users';
import MyProducts from './pages/MyProducts';
import Cart from './pages/Cart';
import MyPurchases from './pages/MyPurchases';
import ProductDetail from './pages/ProductDetail';

export default function App() {
  return (
    <BrowserRouter>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <main className="flex-grow-1">
          <Routes>
            {/* RUTAS PÚBLICAS */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            {/* 🔒 RUTAS PROTEGIDAS PARA CUALQUIER USUARIO LOGUEADO */}
            <Route
              path="/my-purchases"
              element={
                <ProtectedRoute>
                  <MyPurchases />
                </ProtectedRoute>
              }
            />
            {/* 🔒 RUTAS PROTEGIDAS PARA CUALQUIER USUARIO LOGUEADO */}
            <Route
              path="/my-products"
              element={
                <ProtectedRoute allowedRoles={['vendedor', 'admin']}>
                  <MyProducts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-product"
              element={
                <ProtectedRoute allowedRoles={['vendedor', 'admin']}>
                  <CreateProduct />
                </ProtectedRoute>
              }
            />

            {/* Ruta protegida (Solo Admin) */}
            <Route
              path="/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Users />
                </ProtectedRoute>
              }
            />

            {/* Redirección por defecto si la ruta no existe */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
