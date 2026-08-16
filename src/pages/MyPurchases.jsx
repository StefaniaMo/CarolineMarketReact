import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function MyPurchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const token = localStorage.getItem('token'); // Ajusta según la clave donde guardes tu token
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/orders/mis-compras`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setPurchases(data);
      } catch (error) {
        console.error('Error al cargar las compras:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
  }, []);

  if (loading) {
    return (
      <div className="container my-5 text-center py-5">
        <p className="text-muted fw-semibold">Cargando tus compras...</p>
      </div>
    );
  }

  if (purchases.length === 0) {
    return (
      <div className="container my-5 text-center py-5">
        <h3 className="fw-bold text-muted mb-3">Aún no registras compras 🛒</h3>
        <p className="text-secondary mb-4">Explora nuestro catálogo y realiza tu primer pedido.</p>
        <Link to="/products" className="btn btn-dark fw-semibold">
          Ir al Catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="container my-5" style={{ maxWidth: '700px' }}>
      <h2 className="fw-bold mb-4 text-center">Mis Compras 📦</h2>

      {purchases.map((compra, index) => (
        <div className="card shadow-sm border-0 mb-4 p-4" key={compra._id || index}>
          <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
            <span className="fw-bold text-muted">
              {compra.numeroCompra || `Pedido #${index + 1}`} (
              {new Date(compra.fecha || compra.createdAt).toLocaleDateString('es-AR')})
            </span>
            <span className="badge bg-success">{compra.estado || 'Completado'}</span>
          </div>

          <ul className="list-group list-group-flush mb-3">
            {/* Usamos compra.productos según el esquema de MongoDB */}
            {(compra.productos || []).map((prod, pIdx) => (
              <li
                className="list-group-item d-flex justify-content-between align-items-center px-0"
                key={pIdx}
              >
                <div>
                  <span className="fw-semibold">{prod.nombre}</span>
                  <small className="text-muted ms-2">(x{prod.cantidad})</small>
                  {prod.talleSeleccionado && (
                    <small className="text-muted ms-2">(Talle: {prod.talleSeleccionado})</small>
                  )}
                </div>
                <span className="fw-bold">${prod.precio * prod.cantidad}</span>
              </li>
            ))}
          </ul>

          <div className="d-flex justify-content-between align-items-center pt-2 border-top">
            <span className="fs-5 fw-bold">Total Pagado:</span>
            <span className="fs-4 fw-bold text-success">${compra.total}</span>
          </div>

          <div className="alert alert-success text-center mt-4 mb-0 fw-bold" role="alert">
            ¡Gracias por su compra!
          </div>
        </div>
      ))}
    </div>
  );
}
