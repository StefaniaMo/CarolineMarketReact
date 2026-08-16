import { createSlice } from '@reduxjs/toolkit';

const obtenerUsuarioInicial = () => {
  try {
    const item = localStorage.getItem('usuario');
    if (!item || item === 'undefined') return null;
    return JSON.parse(item);
  } catch {
    return null;
  }
};

const userSlice = createSlice({
  name: 'user',
  initialState: {
    usuario: obtenerUsuarioInicial(),
    token: localStorage.getItem('token') !== 'undefined' ? localStorage.getItem('token') : null,
  },
  reducers: {
    setUser: (state, action) => {
      state.usuario = action.payload;
    },
    logout: (state) => {
      state.usuario = null;
      state.token = null;
      localStorage.removeItem('usuario');
      localStorage.removeItem('token');
    },
  },
});

export const { setUser, logout } = userSlice.actions;
export default userSlice.reducer;