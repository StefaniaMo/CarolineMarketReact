import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function MyPurchases() {
  // Inicialización directa sin useEffect
  const [purchases] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mis_compras')) || [];
    } catch {
      return [];
    }
  });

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
        <div className="card shadow-sm border-0 mb-4 p-4" key={index}>
          <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
            <span className="fw-bold text-muted">
              Pedido #{index + 1} ({compra.fecha})
            </span>
            <span className="badge bg-success">Completado</span>
          </div>

          <ul className="list-group list-group-flush mb-3">
            {compra.items.map((prod, pIdx) => (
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
            ¡Gracias por su compra! 🎉
          </div>
        </div>
      ))}
    </div>
  );
}
