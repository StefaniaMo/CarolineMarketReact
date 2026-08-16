import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validar contraseña
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    try {
      // Enviar datos al Backend
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/auth/register`, {
        nombre: formData.nombre,
        apellido: formData.apellido,
        email: formData.email,
        password: formData.password
      });

      // Cartel de éxito enviado desde el backend ("Cuenta creada exitosamente")
      setMensajeExito(res.data.mensaje);

      // Redirigir al Login después de 2 segundos
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      // Si el email ya existe o hay error en el server
      setError(err.response?.data?.mensaje || 'Error al conectar con el servidor.');
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: '480px' }}>
      <div className="card shadow-sm border-0 p-4">
        <h3 className="fw-bold text-center mb-4">Crear Cuenta</h3>

        {mensajeExito && (
          <div className="alert alert-success text-center py-2 fw-medium" role="alert">
            {mensajeExito}
          </div>
        )}

        {error && (
          <div className="alert alert-danger text-center py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-2 mb-3">
            <div className="col-6">
              <label className="form-label small fw-semibold">Nombre</label>
              <input 
                type="text" 
                name="nombre"
                className="form-control" 
                required 
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Stefania"
              />
            </div>
            <div className="col-6">
              <label className="form-label small fw-semibold">Apellido</label>
              <input 
                type="text" 
                name="apellido"
                className="form-control" 
                required 
                value={formData.apellido}
                onChange={handleChange}
                placeholder="Molina"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Correo Electrónico</label>
            <input 
              type="email" 
              name="email"
              className="form-control" 
              required 
              value={formData.email}
              onChange={handleChange}
              placeholder="ejemplo@correo.com"
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Contraseña</label>
            <input 
              type="password" 
              name="password"
              className="form-control" 
              required 
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold">Repetir Contraseña</label>
            <input 
              type="password" 
              name="confirmPassword"
              className="form-control" 
              required 
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-dark w-100 fw-semibold py-2 mb-3">
            Registrarse
          </button>

          <p className="text-center small text-muted mb-0">
            ¿Ya tenés una cuenta?{' '}
            <Link to="/login" className="text-dark fw-bold text-decoration-none">
              Iniciar Sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}