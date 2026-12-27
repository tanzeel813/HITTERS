import { Link, NavLink, Routes, Route } from 'react-router-dom'
import { useStore } from './Store'
import { Home, Shop, Product, Cart, Contact, Returns } from './Pages'

export default function App() {
  const { cart } = useStore()
  const count = cart.reduce((n, { qty }) => n + qty, 0)
  return (
    <>
      <div className="strip">7 din ki return policy | 03180548919</div>
      <header>
        <Link to="/" className="logo">HITTERS</Link>
        <nav>
          <NavLink to="/shop">Shirts</NavLink>
          <NavLink to="/returns">Returns</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <NavLink to="/cart">Cart ({count})</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<h1>Page nahi mila</h1>} />
        </Routes>
      </main>
      <footer>
        <b>HITTERS</b>
        <p>Sirf shirts. Contact: <a href="tel:03180548919">03180548919</a></p>
        <Link to="/returns">Return policy</Link>
      </footer>
    </>
  )
}
