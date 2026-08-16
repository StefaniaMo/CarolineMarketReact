import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

export default function MyProducts() {
  const user = useSelector((state) => state.user?.usuario);
  const token = useSelector((state) => state.user?.token) || localStorage.getItem('token');

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para la edición de producto
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    categoria: '',
    talles: '',
    imagen: '',
    descripcion: '',
  });

  const isAdmin = user?.role === 'admin';

    // 📦 Cargar productos al montar el componente
    useEffect(() => {
      const fetchProducts = async () => {
        try {
          const url = isAdmin
            ? `${import.meta.env.VITE_BACKEND_URL}/api/productos`
            : `${import.meta.env.VITE_BACKEND_URL}/api/productos/mis-productos`;

          const res = await axios.get(url, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setProducts(res.data);
        } catch (error) {
          console.error('Error al cargar productos:', error);
        } finally {
          setLoading(false);
        }
      };

      fetchProducts();
    }, [isAdmin, token]);
  

  // Función para eliminar producto
  async function handleDelete (id) {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este producto?')) return;

    try {
      await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/productos/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(products.filter((p) => (p._id || p.id) !== id));
      alert('Producto eliminado exitosamente.');
    } catch (error) {
      console.error('Error al eliminar:', error);
      alert('No se pudo eliminar el producto.');
    }
  }

  // Abrir modal de edición
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      nombre: product.nombre || '',
      precio: product.precio || '',
      categoria: product.categoria || '',
      talles: Array.isArray(product.talles) ? product.talles.join(', ') : product.talles || '',
      imagen: product.imagen || '',
      descripcion: product.descripcion || '',
    });
  };

  // Guardar cambios del producto editado
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const id = editingProduct._id || editingProduct.id;

    try {
      const updatedData = {
        ...formData,
        precio: Number(formData.precio),
        talles: typeof formData.talles === 'string'
          ? formData.talles.split(',').map((t) => t.trim())
          : formData.talles,
      };

      const res = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/productos/${id}`, updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Actualizar lista local
      setProducts(products.map((p) => ((p._id || p.id) === id ? res.data : p)));
      setEditingProduct(null);
      alert('Producto actualizado con éxito.');
    } catch (error) {
      console.error('Error al actualizar:', error);
      alert('Hubo un error al guardar los cambios.');
    }
  };

  if (loading) return <div className="text-center my-5 py-5 fs-4">Cargando productos...</div>;

  return (
    <div className="container my-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">
          {isAdmin ? 'Gestión Global de Productos 🛠️' : 'Mis Productos Publicados 📦'}
        </h2>
      </div>

      {products.length === 0 ? (
        <div className="alert alert-info text-center py-4">
          {isAdmin
            ? 'No hay productos en el sistema.'
            : 'Aún no tenés productos publicados. ¡Crea el primero desde la opción Publicar!'}
        </div>
      ) : (
        <div className="table-responsive shadow-sm rounded border">
          <table className="table align-middle mb-0 bg-white">
            <thead className="table-dark">
              <tr>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th className="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const id = product._id || product.id;
                return (
                  <tr key={id}>
                    <td>
                      <img
                        src={product.imagen || 'https://via.placeholder.com/60'}
                        alt={product.nombre}
                        className="rounded"
                        style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                      />
                    </td>
                    <td className="fw-semibold">{product.nombre}</td>
                    <td>
                      <span className="badge bg-secondary">{product.categoria || 'General'}</span>
                    </td>
                    <td className="fw-bold text-success">
                      ${product.precio?.toLocaleString('es-AR')}
                    </td>
                    <td className="text-center">
                      <div className="d-flex justify-content-center gap-2">
                        {/* Editar disponible para Vendedor y Admin */}
                        <button
                          className="btn btn-sm btn-outline-primary fw-semibold"
                          onClick={() => handleOpenEdit(product)}
                        >
                          ✏️ Editar
                        </button>

                        {/* Eliminar disponible para Vendedor y Admin */}
                        <button
                          className="btn btn-sm btn-outline-danger fw-semibold"
                          onClick={() => handleDelete(id)}
                        >
                          🗑️ Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ✏️ MODAL SIMPLE DE EDICIÓN */}
      {editingProduct && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Editar Producto</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditingProduct(null)}
                ></button>
              </div>

              <form onSubmit={handleSaveEdit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nombre</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      required
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Precio ($)</label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.precio}
                        onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Categoría</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.categoria}
                        onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Talles (Separados por coma)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ej: 1, 2, 3 o S, M, L"
                      value={formData.talles}
                      onChange={(e) => setFormData({ ...formData, talles: e.target.value })}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">URL Imagen</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.imagen}
                      onChange={(e) => setFormData({ ...formData, imagen: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-dark btn-sm fw-semibold">
                    Guardar Cambios 💾
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}