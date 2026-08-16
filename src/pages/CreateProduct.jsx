import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function CreateProduct() {
  const user = useSelector((state) => state.user.usuario);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    descripcion: '',
    stockGeneral: 1, // Stock para productos sin talle
    categoria: 'Ropa',
    imagen: '',
  });

  const [isNewCategory, setIsNewCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [productType, setProductType] = useState('ropa');
  const [tallesStock, setTallesStock] = useState([]); // [{ talle: 'M', stock: 5 }]

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const tallesRopa = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const tallesZapatillas = Array.from({ length: 25 }, (_, i) => (i + 20).toString());

  // Activar/desactivar un talle e inicializar su stock en 1
  const handleTalleToggle = (talle) => {
    const existe = tallesStock.find((t) => t.talle === talle);
    if (existe) {
      setTallesStock(tallesStock.filter((t) => t.talle !== talle));
    } else {
      setTallesStock([...tallesStock, { talle, stock: 1 }]);
    }
  };

  // Modificar la cantidad de stock de un talle específico
  const handleStockChange = (talle, nuevoStock) => {
    const cantidad = Math.max(1, Number(nuevoStock));
    setTallesStock(tallesStock.map((t) => (t.talle === talle ? { ...t, stock: cantidad } : t)));
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('Debes iniciar sesión para publicar un producto.');
      return;
    }

    const finalCategory = isNewCategory ? customCategory : formData.categoria;

    // Si es "otro", el stock total es el general. Si tiene talles, se calcula sumando el stock de cada talle.
    const totalStock =
      productType === 'otro'
        ? Number(formData.stockGeneral)
        : tallesStock.reduce((acc, item) => acc + item.stock, 0);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/productos`,
        {
          ...formData,
          precio: Number(formData.precio),
          stock: totalStock,
          categoria: finalCategory,
          talles: productType === 'otro' ? [] : tallesStock,
          vendedorId: user.id || user._id,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setMessage('¡Producto publicado con éxito!');
      setTimeout(() => navigate('/products'), 1500);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al publicar el producto.');
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: '650px' }}>
      <div className="card shadow-sm border-0 p-4">
        <h3 className="fw-bold text-center mb-4">Publicar Producto 🛍️</h3>

        {message && <div className="alert alert-success text-center">{message}</div>}
        {error && <div className="alert alert-danger text-center">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Título del Producto</label>
            <input
              type="text"
              name="nombre"
              className="form-control"
              required
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ej: Remera de Algodón"
            />
          </div>

          <div className="row g-2 mb-3">
            <div className="col-6">
              <label className="form-label small fw-semibold">Precio ($)</label>
              <input
                type="number"
                name="precio"
                className="form-control"
                required
                value={formData.precio}
                onChange={handleChange}
              />
            </div>

            {productType === 'otro' && (
              <div className="col-6">
                <label className="form-label small fw-semibold">Stock Total</label>
                <input
                  type="number"
                  name="stockGeneral"
                  className="form-control"
                  required
                  value={formData.stockGeneral}
                  onChange={handleChange}
                  min="1"
                />
              </div>
            )}
          </div>

          {/* Categoría */}
          <div className="mb-3">
            <label className="form-label small fw-semibold">Categoría</label>
            {!isNewCategory ? (
              <select
                name="categoria"
                className="form-select mb-2"
                value={formData.categoria}
                onChange={handleChange}
              >
                <option value="Remeras">Remeras</option>
                <option value="Abrigos">Abrigos</option>
                <option value="Pantalones">Pantalones</option>
                <option value="Zapatillas">Zapatillas</option>
                <option value="Accesorios">Accesorios</option>
              </select>
            ) : (
              <input
                type="text"
                className="form-control mb-2"
                placeholder="Escribe la nueva categoría"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                required
              />
            )}
            <div className="form-check small">
              <input
                type="checkbox"
                className="form-check-input"
                id="newCat"
                checked={isNewCategory}
                onChange={(e) => setIsNewCategory(e.target.checked)}
              />
              <label className="form-check-label text-muted" htmlFor="newCat">
                Agregar una categoría nueva
              </label>
            </div>
          </div>

          {/* Selección de Tipo y Talles con Stock */}
          <div className="mb-3">
            <label className="form-label small fw-semibold">Tipo de Talles</label>
            <select
              className="form-select mb-2"
              value={productType}
              onChange={(e) => {
                setProductType(e.target.value);
                setTallesStock([]);
              }}
            >
              <option value="ropa">Ropa (XS, S, M, L, XL, XXL)</option>
              <option value="zapatillas">Zapatillas (Talles 20 al 44)</option>
              <option value="otro">Sin Talle (Accesorios / Varios)</option>
            </select>

            {productType !== 'otro' && (
              <>
                <p className="small text-muted mb-2">
                  Haz clic en los talles disponibles para activarlos:
                </p>
                <div className="d-flex flex-wrap gap-1 mb-3">
                  {(productType === 'ropa' ? tallesRopa : tallesZapatillas).map((talle) => {
                    const seleccionado = tallesStock.some((t) => t.talle === talle);
                    return (
                      <button
                        type="button"
                        key={talle}
                        onClick={() => handleTalleToggle(talle)}
                        className={`btn btn-sm ${seleccionado ? 'btn-dark' : 'btn-outline-secondary'}`}
                      >
                        {talle}
                      </button>
                    );
                  })}
                </div>

                {/* Inputs de Stock para cada talle seleccionado */}
                {tallesStock.length > 0 && (
                  <div className="p-3 bg-light rounded border mb-3">
                    <label className="form-label small fw-bold mb-2">
                      Definir Stock por Talle:
                    </label>
                    <div className="row g-2">
                      {tallesStock.map((item) => (
                        <div
                          key={item.talle}
                          className="col-6 col-sm-4 d-flex align-items-center gap-2"
                        >
                          <span className="badge bg-dark fs-6">{item.talle}</span>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={item.stock}
                            min="1"
                            onChange={(e) => handleStockChange(item.talle, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">URL de la Foto</label>
            <input
              type="url"
              name="imagen"
              className="form-control"
              placeholder="https://..."
              value={formData.imagen}
              onChange={handleChange}
            />
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold">Descripción</label>
            <textarea
              name="descripcion"
              className="form-control"
              rows="3"
              required
              value={formData.descripcion}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn-dark w-100 fw-semibold py-2">
            Publicar
          </button>
        </form>
      </div>
    </div>
  );
}
