import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { dbGetAll, dbPut, dbDelete, dbClear, uid } from '../lib/db';
import { getTimeAccent } from '../lib/colours';

const StoreContext = createContext(null);

const initialState = {
  clothes: [],
  outfits: [],
  accessories: [],
  loading: true,
  theme: 'light',
  toast: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_CLOTH':
      return { ...state, clothes: [...state.clothes, action.payload] };
    case 'DEL_CLOTH':
      return { ...state, clothes: state.clothes.filter(c => c.id !== action.payload) };
    case 'ADD_OUTFIT':
      return { ...state, outfits: [...state.outfits, action.payload] };
    case 'DEL_OUTFIT':
      return { ...state, outfits: state.outfits.filter(o => o.id !== action.payload) };
    case 'ADD_ACC':
      return { ...state, accessories: [...state.accessories, action.payload] };
    case 'DEL_ACC':
      return { ...state, accessories: state.accessories.filter(a => a.id !== action.payload) };
    case 'CLEAR_ALL':
      return { ...state, clothes: [], outfits: [], accessories: [] };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'TOAST':
      return { ...state, toast: action.payload };
    default:
      return state;
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load from IDB on mount
  useEffect(() => {
    (async () => {
      const [clothes, outfits, accessories] = await Promise.all([
        dbGetAll('clothes'),
        dbGetAll('outfits'),
        dbGetAll('accessories'),
      ]);
      dispatch({ type: 'LOAD', payload: { clothes, outfits, accessories } });
    })();

    // Theme
    const saved = localStorage.getItem('cw-theme') || 'light';
    dispatch({ type: 'SET_THEME', payload: saved });
    document.documentElement.classList.toggle('dark', saved === 'dark');

    // Accent
    function applyAccent() {
      const { hue, sat, lig } = getTimeAccent();
      document.documentElement.style.setProperty('--accent-h', hue);
      document.documentElement.style.setProperty('--accent-s', sat);
      document.documentElement.style.setProperty('--accent-l', lig);
    }
    applyAccent();
    const interval = setInterval(applyAccent, 60_000);
    return () => clearInterval(interval);
  }, []);

  const toast = useCallback((msg, type = 'success') => {
    dispatch({ type: 'TOAST', payload: { msg, type, id: Date.now() } });
    setTimeout(() => dispatch({ type: 'TOAST', payload: null }), 3000);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = state.theme === 'light' ? 'dark' : 'light';
    dispatch({ type: 'SET_THEME', payload: next });
    localStorage.setItem('cw-theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  }, [state.theme]);

  const addCloth = useCallback(async (data) => {
    const item = { id: uid(), ...data, created: Date.now() };
    await dbPut('clothes', item);
    dispatch({ type: 'ADD_CLOTH', payload: item });
    toast('Item added to wardrobe');
    return item;
  }, [toast]);

  const delCloth = useCallback(async (id) => {
    await dbDelete('clothes', id);
    dispatch({ type: 'DEL_CLOTH', payload: id });
    toast('Item removed');
  }, [toast]);

  const addOutfit = useCallback(async (data) => {
    const item = { id: uid(), ...data, created: Date.now() };
    await dbPut('outfits', item);
    dispatch({ type: 'ADD_OUTFIT', payload: item });
    toast('Outfit saved');
    return item;
  }, [toast]);

  const delOutfit = useCallback(async (id) => {
    await dbDelete('outfits', id);
    dispatch({ type: 'DEL_OUTFIT', payload: id });
    toast('Outfit removed');
  }, [toast]);

  const addAcc = useCallback(async (data) => {
    const item = { id: uid(), ...data, created: Date.now() };
    await dbPut('accessories', item);
    dispatch({ type: 'ADD_ACC', payload: item });
    toast('Accessory added');
    return item;
  }, [toast]);

  const delAcc = useCallback(async (id) => {
    await dbDelete('accessories', id);
    dispatch({ type: 'DEL_ACC', payload: id });
    toast('Accessory removed');
  }, [toast]);

  const exportData = useCallback(() => {
    const data = {
      version: 2,
      exported: new Date().toISOString(),
      clothes: state.clothes,
      outfits: state.outfits,
      accessories: state.accessories,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `crafty-wardrobe-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    toast('Data exported');
  }, [state, toast]);

  const importData = useCallback(async (file) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      let added = { clothes: 0, outfits: 0, accessories: 0 };
      for (const c of (data.clothes || [])) {
        if (!state.clothes.find(x => x.id === c.id)) {
          await dbPut('clothes', c);
          dispatch({ type: 'ADD_CLOTH', payload: c });
          added.clothes++;
        }
      }
      for (const o of (data.outfits || [])) {
        if (!state.outfits.find(x => x.id === o.id)) {
          await dbPut('outfits', o);
          dispatch({ type: 'ADD_OUTFIT', payload: o });
          added.outfits++;
        }
      }
      for (const a of (data.accessories || [])) {
        if (!state.accessories.find(x => x.id === a.id)) {
          await dbPut('accessories', a);
          dispatch({ type: 'ADD_ACC', payload: a });
          added.accessories++;
        }
      }
      toast(`Imported: ${added.clothes} clothes, ${added.outfits} outfits, ${added.accessories} accessories`);
    } catch {
      toast('Invalid JSON file', 'error');
    }
  }, [state, toast]);

  const clearAll = useCallback(async () => {
    await Promise.all([dbClear('clothes'), dbClear('outfits'), dbClear('accessories')]);
    dispatch({ type: 'CLEAR_ALL' });
    toast('All data cleared');
  }, [toast]);

  return (
    <StoreContext.Provider value={{
      ...state, toast, toggleTheme,
      addCloth, delCloth,
      addOutfit, delOutfit,
      addAcc, delAcc,
      exportData, importData, clearAll,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
