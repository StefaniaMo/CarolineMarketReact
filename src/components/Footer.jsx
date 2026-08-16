import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-top py-4 mt-auto">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center text-center text-md-start gap-3">
        {/* Copyright */}
        <span className="text-muted small">
          &copy; {new Date().getFullYear()} Caroline Market. Todos los derechos reservados.
          Desarrollado por Stefania Molina.
        </span>

        {/* Enlaces de políticas */}
        <div className="d-flex justify-content-center justify-content-md-end gap-3 small">
          <Link to="#" className="text-secondary text-decoration-none">
            Políticas de Privacidad
          </Link>
          <span className="text-muted">|</span>
          <Link to="#" className="text-secondary text-decoration-none">
            Términos de Servicio
          </Link>
        </div>
      </div>
    </footer>
  );
}
