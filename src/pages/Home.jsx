import { Link } from 'react-router-dom';
import slider1 from '../assets/slider/slideshow-1.jpg';
import slider2 from '../assets/slider/slideshow-2.jpg';
import slider3 from '../assets/slider/slideshow-3.jpg';
import slider4 from '../assets/slider/slideshow-4.jpg';
import slider5 from '../assets/slider/slideshow-5.jpg';

const sliderImages = [slider1, slider2, slider3, slider4, slider5];

const categorias = [
  { nombre: 'Remeras', color: 'linear-gradient(135deg, #f4c2c2 0%, #f48fb1 100%)' },
  { nombre: 'Abrigos', color: 'linear-gradient(135deg, #d7d8ff 0%, #7c83ff 100%)' },
  { nombre: 'Pantalones', color: 'linear-gradient(135deg, #bfe3d1 0%, #55b4a2 100%)' },
  { nombre: 'Zapatillas', color: 'linear-gradient(135deg, #f9d58b 0%, #f39c12 100%)' },
  { nombre: 'Accesorios', color: 'linear-gradient(135deg, #d9c1f5 0%, #8e5cf6 100%)' },
];

export default function Home() {
  return (
    <div className="container-fluid px-0">
      <section className="position-relative overflow-hidden  bg-black">
        <div
          id="homeCarousel"
          className="carousel slide opacity-75"
          data-bs-ride="carousel"
          data-bs-interval="3000"
        >
          <div className="carousel-inner">
            {sliderImages.map((image, index) => (
              <div key={index} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
                <img
                  src={image}
                  alt={`Slide ${index + 1}`}
                  className="d-block w-100"
                  style={{ height: '560px', objectFit: 'cover', filter: 'brightness(0.8)' }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="position-absolute top-50 start-50 translate-middle text-center w-100 px-3">
          <div className="d-inline-block px-4 py-3 rounded-4 border border-light border-opacity-25 bg-white bg-opacity-75 shadow-lg backdrop-blur-1">
            <span className="badge rounded-pill bg-dark-subtle text-dark border px-3 py-2 mb-3 border-black">
              Tienda seleccionada
            </span>
            <h1 className="fw-bold display-6 mb-3">Bienvenido a Caroline Market 🌸</h1>
            <p className="lead text-muted mx-auto mb-0" style={{ maxWidth: '700px' }}>
              Tu tienda de productos seleccionados.
            </p>
          </div>
        </div>
      </section>

      <section className="container py-5">
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4 justify-content-center">
          <div className="col d-flex justify-content-center">
            <Link
              to="/products"
              className="text-decoration-none w-100 d-flex justify-content-center"
            >
              <button
                type="button"
                className="btn border-0 rounded-4 shadow-sm text-white fw-bold fs-5 w-100"
                style={{
                  minHeight: '110px',
                  background: 'linear-gradient(135deg, rgb(31, 41, 55) 0%, rgb(75, 85, 99) 100%)',
                  maxWidth: '320px',
                  letterSpacing: '0.04em',
                }}
              >
                Todos
              </button>
            </Link>
          </div>
          {categorias.map((categoria) => (
            <div key={categoria.nombre} className="col d-flex justify-content-center">
              <Link
                to={`/products?categoria=${encodeURIComponent(categoria.nombre)}`}
                className="text-decoration-none w-100 d-flex justify-content-center"
              >
                <button
                  type="button"
                  className="btn border-0 rounded-4 shadow-sm text-white fw-bold fs-5 w-100"
                  style={{
                    minHeight: '110px',
                    background: categoria.color,
                    maxWidth: '320px',
                    letterSpacing: '0.04em',
                  }}
                >
                  {categoria.nombre}
                </button>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
