import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setUser } from '../redux/userSlice';
import axios from 'axios';

export default function Navbar() {
  const user = useSelector((state) => state.user?.usuario);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef(null);
  const searchRequestIdRef = useRef(0);

  const totalItems = useSelector((state) =>
    state.cart.items.reduce((acc, item) => acc + item.cantidad, 0),
  );

  // Carga de categorías
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/productos`);
        const uniqueCats = ['Todas', ...new Set(res.data.map((p) => p.categoria || 'General'))];
        setCategories(uniqueCats);
      } catch (error) {
        console.error('Error al cargar categorías:', error);
      }
    };
    fetchCategories();
  }, []);

  // Buscador con debounce optimizado
  useEffect(() => {
    // Si no está abierto o no hay texto, no creamos ningún timer
    if (!isSearchOpen || !searchQuery.trim()) {
      return;
    }

    const currentRequestId = ++searchRequestIdRef.current;

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsSearching(true);

        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/productos/buscar`,
          { params: { q: searchQuery.trim() } },
        );
        // Verifica que la petición que acaba de responder sea la más reciente
        // Evitar los race conditions(preguntas viejas)
        if (currentRequestId === searchRequestIdRef.current) {
          setSearchResults(data || []);
        }
      } catch (error) {
        console.error('Error al buscar productos:', error);
        if (currentRequestId === searchRequestIdRef.current) {
          setSearchResults([]);
        }
      } finally {
        if (currentRequestId === searchRequestIdRef.current) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [isSearchOpen, searchQuery]);

  const closeNavbar = () => {
    const navbar = document.getElementById('navbarContent');
    if (navbar && navbar.classList.contains('show')) {
      navbar.classList.remove('show');
    }
  };
  // Para que el cartel de busqueda se cierre solo cuando toquemos algún artículo filtrado en la búsqueda
  const closeSearch = () => {
    searchRequestIdRef.current += 1;
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
    setIsSearching(false);
  };

  // Cierra la sesión del usuario
  const handleLogout = () => {
    closeNavbar();
    closeSearch();
    localStorage.removeItem('token');
    dispatch(setUser(null));
    navigate('/login');
  };

  // Items del navbar
  const navItems = [
    {
      to: '/users',
      title: 'Usuarios',
      icon: 'group',
      show: user?.role === 'admin',
    },
    {
      to: '/create-product',
      title: 'Publicar Producto',
      icon: 'add',
      show: user?.role === 'admin' || user?.role === 'vendedor',
    },
    {
      to: '/products',
      title: 'Categorías',
      icon: 'shopping_bag',
      show: true,
    },
    {
      to: '/cart',
      title: 'Mi Carrito',
      icon: 'shopping_cart',
      show: true,
      notification_badge: totalItems,
    },
  ];

  //Sirve para renderizar botones de navegación en el menú o barra superior
  const renderNavButton = (item) => {
    const className = `btn btn-outline-light btn-sm border-0 d-inline-flex align-items-center justify-content-center p-0 ${item.notification_badge ? 'position-relative' : ''}`;
    const content = (
      <>
        <span className="material-symbols-rounded fs-5">{item.icon}</span>
        {Boolean(item?.notification_badge && item.notification_badge > 0) && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {item.notification_badge}
          </span>
        )}
      </>
    );

    if (item.to) {
      return (
        <Link
          key={item.title}
          className={className}
          to={item.to}
          title={item.title}
          style={{ width: '36px', height: '36px' }}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        key={item.title}
        className={className}
        title={item.title}
        onClick={item.onClick}
        style={{ width: '36px', height: '36px' }}
      >
        {content}
      </button>
    );
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm py-2 position-relative">
      <div className="container d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center position-relative">
        <div className="d-flex justify-content-center justify-content-lg-start my-2 my-lg-0">
          <Link className="navbar-brand fw-bold fs-4 m-0" to="/" onClick={closeNavbar}>
            Caroline Market
          </Link>
        </div>

        <div className="d-flex justify-content-between align-items-center w-100 d-lg-none my-1">
          <button
            className="navbar-toggler border-0 p-1"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContent"
            aria-controls="navbarContent"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="d-flex align-items-center gap-1">
            <Link
              to="/cart"
              className="btn btn-outline-light btn-sm border-0 fs-5 position-relative mobile-cart-button"
              title="Mi Carrito"
              onClick={closeNavbar}
            >
              <span className="material-symbols-rounded fs-5">shopping_cart</span>

              {totalItems > 0 && (
                <span className="position-absolute translate-middle top-0 start-90 translate-end badge rounded-pill bg-danger fs-7">
                  {totalItems}
                </span>
              )}
            </Link>
            <button
              className="btn btn-outline-light btn-sm border-0"
              title="Búsqueda"
              onClick={() => {
                closeNavbar();
                setIsSearchOpen((prev) => !prev);
              }}
            >
              <span className="material-symbols-rounded fs-5">search</span>
            </button>
          </div>
        </div>

        <div className="collapse navbar-collapse navbar-content mt-2 mt-lg-0" id="navbarContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-2 w-100">
            <li className="nav-item d-lg-none">
              <div className="accordion accordion-flush" id="categoriesAccordion">
                <div className="accordion-item bg-dark text-white border-0">
                  <h2 className="accordion-header" id="headingCategories">
                    <button
                      className="accordion-button collapsed bg-dark text-white p-2 shadow-none"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#collapseCategories"
                      aria-expanded="false"
                      aria-controls="collapseCategories"
                    >
                      Categorías
                      <span className="material-symbols-rounded menu-arrow">keyboard_arrow_up</span>
                    </button>
                  </h2>
                  <div
                    id="collapseCategories"
                    className="accordion-collapse collapse"
                    aria-labelledby="headingCategories"
                    data-bs-parent="#categoriesAccordion"
                  >
                    <div className="accordion-body bg-dark py-2 ps-3">
                      <div className="d-flex flex-column gap-2">
                        {categories.map((cat) => (
                          <Link
                            key={cat}
                            to={
                              cat === 'Todas'
                                ? '/products'
                                : `/products?categoria=${encodeURIComponent(cat)}`
                            }
                            className="text-white-50 text-decoration-none small"
                            onClick={closeNavbar}
                          >
                            • {cat}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>

            {user && (user.role === 'vendedor' || user.role === 'admin') && (
              <li className="nav-item px-2 d-lg-none">
                <Link className="nav-link text-white" to="/my-products" onClick={closeNavbar}>
                  {user.role === 'admin' ? 'Administrar Productos' : 'Mis Productos'}
                </Link>
              </li>
            )}

            {user && user.role === 'admin' && (
              <li className="nav-item d-lg-none px-2">
                <Link className="nav-link text-white" to="/users" onClick={closeNavbar}>
                  Usuarios
                </Link>
              </li>
            )}

            {user && (user.role === 'admin' || user.role === 'vendedor') && (
              <li className="nav-item d-lg-none">
                <Link
                  className="btn text-light btn-outline-success m-1 mt-lg-0"
                  to="/create-product"
                  onClick={closeNavbar}
                >
                  + Publicar
                </Link>
              </li>
            )}
          </ul>

          <div className="d-none d-lg-flex align-items-center gap-2 me-3">
            {navItems.filter((item) => item.show).map(renderNavButton)}
            <button
              key="search"
              className="btn btn-outline-light btn-sm border-0 d-inline-flex align-items-center justify-content-center p-0"
              title="Buscar productos"
              onClick={() => {
                closeNavbar();
                setIsSearchOpen((prev) => !prev);
              }}
              style={{ width: '36px', height: '36px' }}
            >
              <span className="material-symbols-rounded fs-5">search</span>
            </button>
          </div>

          <hr className="d-lg-none text-secondary my-2" />

          <div className="d-flex align-items-center gap-2 py-2 py-lg-0">
            {user ? (
              <>
                <Link
                  to={user.role === 'comprador' ? '/my-purchases' : '/my-products'}
                  className="badge bg-secondary py-2 px-3 text-decoration-none text-white fs-6"
                  title={user.role === 'comprador' ? 'Ver mis compras' : 'Ver mis productos'}
                  onClick={closeNavbar}
                >
                  {user.nombre} ({user.role})
                </Link>
                <button onClick={handleLogout} className="btn btn-outline-danger btn-sm">
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-light btn-sm" to="/login" onClick={closeNavbar}>
                  Ingresar
                </Link>
                <Link
                  className="btn btn-light btn-sm fw-semibold"
                  to="/register"
                  onClick={closeNavbar}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>

        {isSearchOpen && (
          <div
            className="position-absolute start-50 translate-middle-x bg-white rounded-4 shadow-lg border mt-2 w-100"
            style={{
              top: '100%',
              maxWidth: '560px',
              zIndex: 2000,
            }}
          >
            <div className="p-3 border-bottom">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <span className="material-symbols-rounded text-muted">search</span>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Buscar productos..."
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    if (!val.trim()) {
                      setSearchResults([]);
                      setIsSearching(false);
                    }
                  }}
                  autoFocus
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeSearch}
                  aria-label="Cerrar búsqueda"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="search-results" style={{ maxHeight: '360px', overflowY: 'auto' }}>
              {isSearching && (
                <div className="p-3 text-center text-muted small fw-semibold">
                  Buscando coincidencias...
                </div>
              )}

              {!isSearching && searchQuery.trim() && searchResults.length === 0 && (
                <div className="p-3 text-center text-muted">No se encontraron resultados.</div>
              )}

              {!isSearching && searchResults.length > 0 && (
                <div className="list-group list-group-flush">
                  {searchResults.map((product) => {
                    const id = product._id || product.id;
                    return (
                      <Link
                        key={id}
                        to={`/product/${id}`}
                        className="list-group-item list-group-item-action d-flex align-items-center gap-3 px-3 py-2 text-dark w-100"
                        onClick={closeSearch}
                      >
                        <img
                          src={
                            product.imagen || 'https://via.placeholder.com/80x80?text=Sin+Imagen'
                          }
                          alt={product.nombre}
                          className="rounded-2"
                          style={{
                            width: '52px',
                            height: '52px',
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                        <div className="flex-grow-1 min-width-0">
                          <div className="fw-semibold text-break">{product.nombre}</div>
                          <div className="small text-muted text-break">
                            {product.categoria || 'General'}
                          </div>
                        </div>
                        <div className="fw-bold text-success text-nowrap ms-auto">
                          ${Number(product.precio || 0).toLocaleString('es-AR')}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
