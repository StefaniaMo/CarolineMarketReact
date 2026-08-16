import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/userSlice';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('comprador');
  const [error, setError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Petición al Backend
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/login`, {
        email,
        password,
        roleSeleccionado: role,
      });

      // Aseguramos capturar el usuario (soporta tanto 'usuario' como 'user')
      const datosUsuario = res.data.usuario || res.data.user;
      const token = res.data.token;

      if (!datosUsuario || !token) {
        setError('El servidor no devolvió los datos completos del usuario.');
        return;
      }

      // 1. Guardamos en localStorage para mantener sesión al recargar/guardar código
      localStorage.setItem('token', token);
      localStorage.setItem('usuario', JSON.stringify(datosUsuario));

      // 2. Guardamos en Redux
      dispatch(setUser(datosUsuario));

      // 3. Redirigimos
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Credenciales inválidas o error de conexión.');
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: '450px' }}>
      <div className="card shadow-sm border-0 p-4">
        <h3 className="fw-bold text-center mb-4">Iniciar Sesión</h3>

        {error && (
          <div className="alert alert-danger text-center py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Correo Electrónico</label>
            <input
              type="email"
              className="form-control"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@correo.com"
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Contraseña</label>
            <input
              type="password"
              className="form-control"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold">Perfil de ingreso</label>
            <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="comprador">Comprador</option>
              <option value="vendedor">Vendedor</option>
            </select>
          </div>

          <button type="submit" className="btn btn-dark w-100 fw-semibold py-2 mb-3">
            Ingresar
          </button>

          <p className="text-center small text-muted mb-0">
            ¿Aún no tenés una cuenta?{' '}
            <Link to="/register" className="text-dark fw-bold text-decoration-none">
              Registrarse
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
