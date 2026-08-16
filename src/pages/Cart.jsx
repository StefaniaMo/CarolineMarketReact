import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { removeFromCart, updateQuantity, clearCart } from '../redux/cartSlice';

export default function Cart() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cartItems = useSelector((state) => state.cart?.items || []);
  const token = useSelector((state) => state.user?.token) || localStorage.getItem('token');

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  const total = cartItems.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const handleCheckout = async () => {
    if (!token) {
      alert('Debés iniciar sesión para realizar una compra.');
      return navigate('/login');
    }

    if (cartItems.length === 0) return;

    setLoading(true);
    try {
      // Enviamos la orden al backend
      await axios.post(
        'http://localhost:5000/api/orders',
        {
          productos: cartItems,
          total,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      // Mostramos el cartel flotante de éxito
      setSuccessMessage(true);

      // Limpiamos el carrito en Redux
      dispatch(clearCart());

      // Esperamos 1.5 segundos y redirigimos a MyPurchases
      setTimeout(() => {
        setSuccessMessage(false);
        navigate('/my-purchases');
      }, 1500);
    } catch (error) {
      console.error('Error en el checkout:', error);
      alert('Ocurrió un error al procesar la compra.');
    } finally {
      setLoading(false);
    }
  };

  // 🛒 VISTA SI EL CARRITO ESTÁ VACÍO
  if (cartItems.length === 0 && !successMessage) {
    return (
      <div className="container my-5 text-center py-5">
        <h3 className="fw-bold mb-3">Tu carrito está vacío 🛍️</h3>
        <p className="text-muted mb-4">¿Aún no te decidiste? Mirá nuestros productos destacados.</p>
        <Link to="/products" className="btn btn-dark fw-semibold px-4">
          Ir a Ver Productos
        </Link>
      </div>
    );
  }

  return (
    <div className="container my-5 position-relative">
      {/* CARTEL FLOTANTE / ALERTA DE ÉXITO */}
      {successMessage && (
        <div
          className="alert alert-success text-center position-fixed top-50 start-50 translate-middle shadow-lg z-3 p-4"
          style={{ minWidth: '300px', borderRadius: '12px' }}
        >
          <h4 className="alert-heading m-0">¡Gracias por su compra! 🎉</h4>
          <p className="m-0 mt-2 text-muted">Redirigiendo a tus compras...</p>
        </div>
      )}

      <div className="container my-4 my-md-5 px-md-5" style={{ maxWidth: '1330px' }}>
        <h2 className="fw-bold mb-4 text-uppercase">Carrito</h2>

        {/* 💻 VISTA ESCRITORIO / TABLETS */}
        <div className="table-responsive mb-4 d-none d-md-block">
          <table className="table align-middle">
            <thead className="table-light text-muted small text-uppercase">
              <tr>
                <th scope="col" style={{ width: '40px' }}></th>
                <th scope="col" style={{ width: '80px' }}></th>
                <th scope="col">Producto</th>
                <th scope="col" className="text-center">
                  Precio
                </th>
                <th scope="col" className="text-center">
                  Cantidad
                </th>
                <th scope="col" className="text-end">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item, index) => {
                const productId = item._id || item.id;
                const subtotal = item.precio * item.cantidad;

                return (
                  <tr key={`desktop-${productId}-${item.talleSeleccionado}-${index}`}>
                    <td className="text-center">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary rounded-circle p-0"
                        style={{
                          width: '26px',
                          height: '26px',
                          lineHeight: '22px',
                          fontSize: '12px',
                        }}
                        title="Eliminar producto"
                        onClick={() =>
                          dispatch(
                            removeFromCart({
                              id: productId,
                              _id: productId,
                              talleSeleccionado: item.talleSeleccionado,
                            }),
                          )
                        }
                      >
                        ✕
                      </button>
                    </td>
                    <td>
                      <Link to={`/product/${productId}`}>
                        <img
                          src={item.imagen || 'https://via.placeholder.com/80'}
                          alt={item.nombre}
                          className="rounded"
                          style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                        />
                      </Link>
                    </td>
                    <td>
                      <Link
                        to={`/product/${productId}`}
                        className="text-decoration-none text-dark fw-semibold d-block text-uppercase small"
                      >
                        {item.nombre}
                      </Link>
                      <div className="small text-muted mt-1">
                        <strong>Talle:</strong> {item.talleSeleccionado || 'Único'}
                      </div>
                    </td>
                    <td className="text-center text-nowrap fw-semibold small">
                      ${item.precio.toLocaleString('es-AR')}
                    </td>
                    <td className="text-center">
                      <div
                        className="input-group input-group-sm mx-auto"
                        style={{ maxWidth: '110px' }}
                      >
                        <button
                          className="btn btn-outline-secondary px-2"
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                id: productId,
                                _id: productId,
                                talleSeleccionado: item.talleSeleccionado,
                                cantidad: Math.max(1, item.cantidad - 1),
                              }),
                            )
                          }
                        >
                          -
                        </button>
                        <span className="form-control text-center bg-white px-1 fw-semibold">
                          {item.cantidad}
                        </span>
                        <button
                          className="btn btn-outline-secondary px-2"
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                id: productId,
                                _id: productId,
                                talleSeleccionado: item.talleSeleccionado,
                                cantidad: item.cantidad + 1,
                              }),
                            )
                          }
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="text-end text-nowrap fw-bold small">
                      ${subtotal.toLocaleString('es-AR')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 📱 VISTA CELULARES / MOBILE */}
        <div className="d-block d-md-none mb-4">
          {cartItems.map((item, index) => {
            const productId = item._id || item.id;
            const subtotal = item.precio * item.cantidad;

            return (
              <div
                key={`mobile-${productId}-${item.talleSeleccionado}-${index}`}
                className="border-bottom py-4"
              >
                <div className="text-center mb-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary rounded-circle p-0"
                    style={{ width: '32px', height: '32px', lineHeight: '28px', fontSize: '14px' }}
                    onClick={() =>
                      dispatch(
                        removeFromCart({
                          id: productId,
                          _id: productId,
                          talleSeleccionado: item.talleSeleccionado,
                        }),
                      )
                    }
                  >
                    ✕
                  </button>
                </div>

                <div className="text-center mb-4">
                  <Link to={`/product/${productId}`}>
                    <img
                      src={item.imagen || 'https://via.placeholder.com/120'}
                      alt={item.nombre}
                      className="rounded"
                      style={{ width: '110px', height: '110px', objectFit: 'cover' }}
                    />
                  </Link>
                </div>

                <div className="d-flex justify-content-between align-items-start mb-2 fs-6">
                  <span className="text-muted fw-normal">Producto:</span>
                  <Link
                    to={`/product/${productId}`}
                    className="text-decoration-none text-dark fw-bold text-end text-uppercase ms-3"
                    style={{ maxWidth: '65%' }}
                  >
                    {item.nombre}
                  </Link>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3 fs-6">
                  <span className="text-muted fw-normal">Talle:</span>
                  <span className="fw-bold">{item.talleSeleccionado || 'Único'}</span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3 fs-6">
                  <span className="text-muted fw-normal">Precio:</span>
                  <span className="fw-bold">${item.precio.toLocaleString('es-AR')}</span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3 fs-6">
                  <span className="text-muted fw-normal">Cantidad:</span>
                  <div className="input-group input-group-sm" style={{ width: '110px' }}>
                    <button
                      className="btn btn-outline-secondary px-2"
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: productId,
                            _id: productId,
                            talleSeleccionado: item.talleSeleccionado,
                            cantidad: Math.max(1, item.cantidad - 1),
                          }),
                        )
                      }
                    >
                      -
                    </button>
                    <span className="form-control text-center bg-white px-1 fw-semibold">
                      {item.cantidad}
                    </span>
                    <button
                      className="btn btn-outline-secondary px-2"
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: productId,
                            _id: productId,
                            talleSeleccionado: item.talleSeleccionado,
                            cantidad: item.cantidad + 1,
                          }),
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center fs-6">
                  <span className="text-muted fw-normal">Subtotal:</span>
                  <span className="fw-bold fs-5 text-dark">
                    ${subtotal.toLocaleString('es-AR')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* TOTAL Y BOTONES DE ACCIÓN */}
        <div className="row align-items-center justify-content-between pt-2 g-3">
          <div className="col-12 col-md-auto text-center text-md-start">
            <Link to="/products" className="btn btn-outline-dark fw-semibold w-100 w-md-auto">
              ← Seguir Comprando
            </Link>
          </div>
          <div className="col-12 col-md-auto text-center text-md-end">
            <div className="mb-3 mb-md-2">
              <span className="text-muted text-uppercase small me-2">Total del carrito:</span>
              <span className="fs-3 fw-bold text-dark d-block d-sm-inline">
                ${total.toLocaleString('es-AR')}
              </span>
            </div>
            <button
              className="btn btn-dark fw-semibold px-4 w-100 w-md-auto py-2 fs-6"
              onClick={handleCheckout}
              disabled={loading || cartItems.length === 0}
            >
              {loading ? 'Procesando...' : 'Finalizar Compra'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
