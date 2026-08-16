import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import axios from 'axios';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [selectedTalle, setSelectedTalle] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/productos/${id}`);
        setProduct(res.data);
      } catch (error) {
        console.error('Error al cargar el producto:', error);
        setErrorMsg('No se pudo cargar el producto.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleSelectTalle = (talle) => {
    setSelectedTalle(talle);
    setValidationError('');
  };

  const handleAddToCart = () => {
    if (!product) return;

    // Si tiene talles disponibles, exige seleccionar uno
    if (listaTalles.length > 0 && !selectedTalle) {
      setValidationError('Por favor selecciona un talle antes de agregar al carrito.');
      return;
    }

    dispatch(
      addToCart({
        ...product,
        talleSeleccionado: selectedTalle || 'Único',
      }),
    );
    navigate('/cart');
  };

  if (loading) return <div className="text-center my-5 py-5 fs-4">Cargando producto...</div>;

  if (errorMsg || !product) {
    return (
      <div className="container my-5 text-center py-5">
        <div className="alert alert-danger">{errorMsg || 'Producto no encontrado'}</div>
        <Link to="/products" className="btn btn-dark fw-semibold">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const nombreVendedor =
    typeof product.vendedor === 'object' && product.vendedor
      ? `${product.vendedor.nombre || ''} ${product.vendedor.apellido || ''}`.trim()
      : 'Vendedor verificado';

  // Normalizamos los talles para soportar tanto objetos {talle, stock} como textos planos antiguos
  const listaTalles =
    product.talles?.map((t) => (typeof t === 'string' ? { talle: t, stock: 1 } : t)) || [];

  return (
    <div className="container my-5" style={{ maxWidth: '900px' }}>
      <Link
        to="/products"
        className="text-decoration-none text-muted mb-4 d-inline-block fw-semibold"
      >
        ← Volver al catálogo
      </Link>

      <div className="card shadow-sm border-0 overflow-hidden">
        <div className="row g-0">
          <div className="col-md-6 bg-light d-flex align-items-center justify-content-center p-3">
            <img
              src={product.imagen || 'https://via.placeholder.com/400x400?text=Sin+Imagen'}
              alt={product.nombre}
              className="img-fluid rounded"
              style={{ maxHeight: '400px', objectFit: 'contain' }}
            />
          </div>

          <div className="col-md-6 p-4 d-flex flex-column justify-content-between">
            <div>
              <span className="badge bg-secondary mb-2 text-uppercase fs-6">
                {product.categoria || 'General'}
              </span>

              <h1 className="fw-bold fs-2 mb-2">{product.nombre}</h1>

              <p className="text-muted small mb-3">
                🏷️ Publicado por <span className="fw-semibold text-dark">{nombreVendedor}</span>
              </p>

              <h3 className="text-success fw-bold fs-2 mb-3">${product.precio}</h3>

              {product.descripcion && (
                <div className="mb-4">
                  <h6 className="fw-bold text-muted mb-1">Descripción:</h6>
                  <p className="text-secondary">{product.descripcion}</p>
                </div>
              )}

              {/* SELECTOR DE TALLES */}
              {listaTalles.length > 0 && (
                <div className="mb-4 p-3 bg-light rounded-3 border">
                  <label className="form-label fw-bold d-block mb-2">
                    Selecciona tu talle:{' '}
                    {selectedTalle && <span className="badge bg-dark ms-2">{selectedTalle}</span>}
                  </label>
                  <div className="d-flex gap-2 flex-wrap">
                    {listaTalles.map((item) => {
                      const talleNombre = item.talle;
                      const sinStock = item.stock <= 0;

                      return (
                        <button
                          key={talleNombre}
                          type="button"
                          disabled={sinStock}
                          className={`btn ${
                            selectedTalle === talleNombre
                              ? 'btn-dark fw-bold'
                              : sinStock
                                ? 'btn-outline-secondary text-decoration-line-through opacity-50'
                                : 'btn-outline-dark'
                          }`}
                          onClick={() => handleSelectTalle(talleNombre)}
                        >
                          {talleNombre} {sinStock && '(Agotado)'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {validationError && (
                <div className="alert alert-warning py-2 small fw-semibold text-center mb-3">
                  ⚠️ {validationError}
                </div>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              className="btn btn-dark btn-lg w-100 fw-semibold mt-3"
            >
              🛒 Agregar al carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
