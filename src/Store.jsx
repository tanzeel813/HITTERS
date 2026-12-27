import { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext()
export const useStore = () => useContext(Ctx)
export const rs = (n) => `Rs. ${n.toLocaleString()}`
const RATE = 280 // demo USD to PKR rate

const readCart = () => {
  try { return JSON.parse(localStorage.getItem('cart')) || [] } catch { return [] }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cart, setCart] = useState(readCart)

  const load = async () => {
    setLoading(true); setError('')
    try {
      const res = await fetch('https://dummyjson.com/products/category/mens-shirts')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setProducts(data.products.map((p) => ({ ...p, price: Math.round(p.price * RATE) })))
    } catch {
      setError('Couldn't load shirts. Check your internet connection.')
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])

  const add = ({ id, title, price, thumbnail }, size) => {
    const key = `${id}-${size}`
    setCart((c) => c.find((i) => i.key === key)
      ? c.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      : [...c, { key, id, title, price, thumbnail, size, qty: 1 }])
  }
  const changeQty = (key, d) =>
    setCart((c) => c.map((i) => (i.key === key ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0))

  const value = { products, loading, error, load, cart, add, changeQty, clear: () => setCart([]) }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
