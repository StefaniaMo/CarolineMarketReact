import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Leemos la categoría actual desde la URL (si no hay, es "Todas")
  const categoriaSeleccionada = searchParams.get('categoria') || 'Todas';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/productos`);
        setProducts(res.data);
      } catch (error) {
        console.error('Error al cargar productos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // 1. Extraemos todas las categorías únicas que existen en la base de datos
  const categoriasBase = ['Todas', 'Remeras', 'Abrigos', 'Pantalones', 'Zapatillas', 'Accesorios'];
  const categoriasDinamicas = products.map((p) => p.categoria).filter(Boolean);
  
  // Unificamos sin duplicados
  const listaCategorias = Array.from(new Set([...categoriasBase, ...categoriasDinamicas]));

  // 2. Filtramos los productos según la categoría seleccionada
  const productosFiltrados = categoriaSeleccionada === 'Todas'
    ? products
    : products.filter(
        (p) => p.categoria?.toLowerCase() === categoriaSeleccionada.toLowerCase()
      );

  if (loading) return <div className="text-center my-5 py-5 fs-4">Cargando productos...</div>;

  return (
    <div className="container my-5">
      <h2 className="fw-bold mb-2">Catálogo de Productos 🛍️</h2>

      {/* 🏷️ CARTELITOS / BADGES DE CATEGORÍAS */}
      <div className="d-flex flex-wrap gap-2 mb-4 align-items-center">
        <span className="small text-muted fw-semibold me-1">Filtrar por:</span>
        {listaCategorias.map((cat) => {
          const isActive = categoriaSeleccionada.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              onClick={() => {
                if (cat === 'Todas') {
                  searchParams.delete('categoria');
                  setSearchParams(searchParams);
                } else {
                  setSearchParams({ categoria: cat });
                }
              }}
              className={`btn btn-sm ${
                isActive ? 'btn-dark' : 'btn-outline-secondary'
              } rounded-pill px-3`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 📦 GRILLA DE PRODUCTOS */}
      {productosFiltrados.length === 0 ? (
        <div className="alert alert-info text-center my-4">
          No hay productos disponibles en la categoría <strong>"{categoriaSeleccionada}"</strong>.
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          {productosFiltrados.map((product) => {
            const id = product._id || product.id;
            return (
              <div key={id} className="col">
                <div className="card h-100 shadow-sm border-0">
                  <Link to={`/product/${id}`} className="text-decoration-none">
                    <img
                      src={product.imagen || 'https://via.placeholder.com/300x300?text=Sin+Imagen'}
                      className="card-img-top p-3 rounded"
                      alt={product.nombre}
                      style={{ height: '220px', objectFit: 'contain' }}
                    />
                  </Link>

                  <div className="card-body d-flex flex-column justify-content-between">
                    <div>
                      <span className="badge bg-secondary mb-2 small">
                        {product.categoria || 'General'}
                      </span>
                      <Link to={`/product/${id}`} className="text-decoration-none text-dark d-block">
                        <h5 className="card-title fw-bold text-truncate">{product.nombre}</h5>
                      </Link>
                      <h6 className="text-success fw-bold fs-5 my-2">
                        ${product.precio?.toLocaleString('es-AR')}
                      </h6>
                    </div>

                    <Link to={`/product/${id}`} className="btn btn-outline-dark w-100 fw-semibold mt-3">
                      Ver opciones / Talles
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}