import { createSlice } from '@reduxjs/toolkit';

// Leemos el carrito inicial desde localStorage si existe
const carritoGuardado = localStorage.getItem('cartItems');
const initialState = {
  items: carritoGuardado ? JSON.parse(carritoGuardado) : [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // 1. Agregar producto al carrito
    addToCart: (state, action) => {
      const newItem = action.payload;
      const itemId = newItem._id || newItem.id;
      const talle = newItem.talleSeleccionado || 'Único';

      // Buscamos si ya existe la combinación de producto + talle
      const existingItem = state.items.find(
        (i) => (i._id === itemId || i.id === itemId) && i.talleSeleccionado === talle
      );

      if (existingItem) {
        existingItem.cantidad += newItem.cantidad || 1;
      } else {
        state.items.push({
          ...newItem,
          _id: itemId,
          id: itemId,
          talleSeleccionado: talle,
          cantidad: newItem.cantidad || 1,
        });
      }

      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },

    // 2. Modificar cantidad (+ / -)
    updateQuantity: (state, action) => {
      const { id, _id, talleSeleccionado, cantidad } = action.payload;
      const targetId = id || _id;

      const item = state.items.find(
        (i) => (i._id === targetId || i.id === targetId) && i.talleSeleccionado === talleSeleccionado
      );

      if (item) {
        item.cantidad = Math.max(1, cantidad);
      }

      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },

    // 3. Eliminar producto
    removeFromCart: (state, action) => {
      const { id, _id, talleSeleccionado } = action.payload;
      const targetId = id || _id;

      state.items = state.items.filter(
        (i) => !((i._id === targetId || i.id === targetId) && i.talleSeleccionado === talleSeleccionado)
      );

      localStorage.setItem('cartItems', JSON.stringify(state.items));
    },

    // 4. Vaciar carrito completo
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('cartItems');
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;