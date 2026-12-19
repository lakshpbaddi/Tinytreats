import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { products } from '../data/products.js';

const StoreContext = createContext(null);

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('Could not reach the API. Check that the server is running.');
  }

  const responseText = await response.text();
  let data;
  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    throw new Error(`The API returned an invalid response (HTTP ${response.status}). Check the API server and database connection.`);
  }
  if (!data || typeof data !== 'object') {
    throw new Error(`The API returned an empty response (HTTP ${response.status}). Check the API server and database connection.`);
  }
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [savedDesignsError, setSavedDesignsError] = useState('');
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    request('/api/auth/me')
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!user) {
      setWishlist([]);
      setSavedDesigns([]);
      return undefined;
    }
    setSavedDesigns([]);
    setSavedDesignsError('');
    request('/api/wishlist')
      .then(({ items }) => { if (active) setWishlist(items); })
      .catch((error) => { console.error('Could not load wishlist:', error); })
    request('/api/designs')
      .then(({ designs }) => { if (active) setSavedDesigns(designs); })
      .catch((error) => {
        if (active) {
          setSavedDesignsError(error.message);
          console.error('Could not load saved designs:', error);
        }
      });
    return () => { active = false; };
  }, [user]);

  const signIn = useCallback(async (credentials, endpoint = '/api/auth/login') => {
    const { user: nextUser } = await request(endpoint, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setUser(nextUser);
    return nextUser;
  }, []);

  const signOut = useCallback(async () => {
    await request('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setWishlist([]);
    setSavedDesigns([]);
    setSavedDesignsError('');
  }, []);

  const toggleWishlist = useCallback(async (productId) => {
    if (!products.some((product) => product.id === productId)) {
      throw new Error('This item is no longer available.');
    }
    const isSaved = wishlist.includes(productId);
    if (user) {
      await request(`/api/wishlist${isSaved ? `/${encodeURIComponent(productId)}` : ''}`, {
        method: isSaved ? 'DELETE' : 'POST',
        ...(isSaved ? {} : { body: JSON.stringify({ productId }) }),
      });
    }
    setWishlist((current) => isSaved
      ? current.filter((id) => id !== productId)
      : current.includes(productId) ? current : [...current, productId]);
  }, [user, wishlist]);

  const saveCustomDesign = useCallback(async (design) => {
    const { design: savedDesign } = await request('/api/designs', {
      method: 'POST',
      body: JSON.stringify(design),
    });
    setSavedDesigns((current) => [savedDesign, ...current]);
    return savedDesign;
  }, []);

  const deleteSavedDesign = useCallback(async (designId) => {
    await request(`/api/designs/${encodeURIComponent(designId)}`, { method: 'DELETE' });
    setSavedDesigns((current) => current.filter((design) => design.id !== designId));
  }, []);

  const value = useMemo(() => ({
    user,
    wishlist,
    savedDesigns,
    savedDesignsError,
    authLoading,
    signIn,
    signOut,
    toggleWishlist,
    saveCustomDesign,
    deleteSavedDesign,
  }), [user, wishlist, savedDesigns, savedDesignsError, authLoading, signIn, signOut, toggleWishlist, saveCustomDesign, deleteSavedDesign]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider.');
  return context;
}
