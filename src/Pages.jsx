import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore, rs } from './Store'

const PHONE = '923180548919'
const whatsapp = (text) => window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`, '_blank')

function Status({ children }) {
  const { loading, error, load } = useStore()
  if (loading) return <p className="note">Loading shirts...</p>
  if (error) return <div className="note"><p>{error}</p><button onClick={load}>Try again</button></div>
  return children
}

const Card = ({ id, title, price, thumbnail }) => (
  <Link to={`/product/${id}`} className="card">
    <img src={thumbnail} alt={title} loading="lazy" />
    <h3>{title}</h3>
    <p>{rs(price)}</p>
  </Link>
)
const Grid = ({ items }) => <div className="grid">{items.map((p) => <Card key={p.id} {...p} />)}</div>

export function Home() {
  const { products } = useStore()
  return (
    <>
      <section className="hero">
        <div>
          <h1>Shirts.<br />Only shirts.</h1>
          <p>Check, plaid and short sleeve shirts for men.</p>
          <Link to="/shop" className="btn">Shop shirts</Link>
        </div>
        {products[0] && <img src={products[0].images[0]} alt={products[0].title} />}
      </section>
      <h2>Featured shirts</h2>
      <Status><Grid items={products.slice(0, 4)} /></Status>
    </>
  )
}

export function Shop() {
  const { products } = useStore()
  const [search, setSearch] = useState('')
  const [max, setMax] = useState('all')
  const [sort, setSort] = useState('default')
  const list = products
    .filter(({ title }) => title.toLowerCase().includes(search.toLowerCase()))
    .filter(({ price }) => max === 'all' || price <= Number(max))
  const sorted = sort === 'default' ? list : [...list].sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price))
  return (
    <>
      <h1>All shirts</h1>
      <div className="filters">
        <input aria-label="Search" placeholder="Search shirts" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Price" value={max} onChange={(e) => setMax(e.target.value)}>
          <option value="all">All prices</option>
          <option value="6000">Up to Rs. 6,000</option>
          <option value="9000">Up to Rs. 9,000</option>
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">Sort</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <Status>{sorted.length ? <Grid items={sorted} /> : <p className="note">No shirts found. Change your search or filters.</p>}</Status>
    </>
  )
}

export function Product() {
  const { id } = useParams()
  return <Status><Details key={id} id={Number(id)} /></Status>
}

function Details({ id }) {
  const { products, add } = useStore()
  const [size, setSize] = useState('')
  const [photo, setPhoto] = useState(0)
  const [msg, setMsg] = useState('')
  const product = products.find((p) => p.id === id)
  if (!product) return <p className="note">Shirt not found. <Link to="/shop">Go to shop</Link></p>
  const { title, price, description, images, brand } = product
  const addToCart = () => {
    if (!size) return setMsg('Select a size first.')
    add(product, size)
    setMsg('Added to cart.')
  }
  return (
    <div className="detail">
      <div>
        <img src={images[photo]} alt={title} />
        <div className="row">
          {images.map((src, i) => (
            <button key={src} className="thumb" onClick={() => setPhoto(i)}><img src={src} alt={`View ${i + 1}`} /></button>
          ))}
        </div>
      </div>
      <div>
        <h1>{title}</h1>
        <h2>{rs(price)}</h2>
        <p>{brand}</p>
        <p>{description}</p>
        <div className="row">
          {['S', 'M', 'L', 'XL'].map((s) => (
            <button key={s} className={size === s ? '' : 'alt'} onClick={() => setSize(s)}>{s}</button>
          ))}
        </div>
        <button onClick={addToCart}>Add to cart</button>
        {msg && <p role="status">{msg}</p>}
        <p><Link to="/returns">7-day return policy</Link></p>
      </div>
    </div>
  )
}

export function Cart() {
  const { cart, changeQty, clear } = useStore()
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [sent, setSent] = useState(false)
  const total = cart.reduce((sum, { price, qty }) => sum + price * qty, 0)
  const change = ({ target: { name, value } }) => setForm({ ...form, [name]: value })
  const order = (e) => {
    e.preventDefault()
    const lines = cart.map(({ title, size, qty }) => `${title} (${size}) x ${qty}`).join('\n')
    whatsapp(`Hitters order\n${lines}\nTotal: ${rs(total)}\n${form.name}, ${form.phone}\n${form.address}`)
    setSent(true)
  }
  if (!cart.length) return <p className="note">Your cart is empty. <Link to="/shop">Browse shirts</Link></p>
  return (
    <>
      <h1>Your cart</h1>
      {cart.map(({ key, title, size, qty, price, thumbnail }) => (
        <div className="item" key={key}>
          <img src={thumbnail} alt={title} />
          <div><b>{title}</b><p>Size {size}, {rs(price)}</p></div>
          <div className="row">
            <button className="alt" aria-label="Decrease" onClick={() => changeQty(key, -1)}>-</button>
            <span>{qty}</span>
            <button className="alt" aria-label="Increase" onClick={() => changeQty(key, 1)}>+</button>
          </div>
        </div>
      ))}
      <h2>Total: {rs(total)}</h2>
      <form onSubmit={order}>
        <input name="name" placeholder="Name" value={form.name} onChange={change} required />
        <input name="phone" type="tel" placeholder="Phone (03XXXXXXXXX)" pattern="03[0-9]{9}" value={form.phone} onChange={change} required />
        <textarea name="address" placeholder="Address" value={form.address} onChange={change} required />
        <button>Order on WhatsApp</button>
      </form>
      {sent && <p>Send the message in WhatsApp. <button className="alt" onClick={clear}>I sent it, clear my cart</button></p>}
    </>
  )
}

export function Contact() {
  const [form, setForm] = useState({ name: '', message: '' })
  const change = ({ target: { name, value } }) => setForm({ ...form, [name]: value })
  const submit = (e) => {
    e.preventDefault()
    whatsapp(`${form.name}: ${form.message}`)
  }
  return (
    <>
      <h1>Contact us</h1>
      <p>Phone / WhatsApp: <a href="tel:03180548919">03180548919</a></p>
      <form onSubmit={submit}>
        <input name="name" placeholder="Name" value={form.name} onChange={change} required />
        <textarea name="message" placeholder="Message" value={form.message} onChange={change} required />
        <button>Send on WhatsApp</button>
      </form>
    </>
  )
}

export const Returns = () => (
  <>
    <h1>7-day return policy</h1>
    <ul>
      <li>You can return or exchange a size within 7 days of delivery.</li>
      <li>The shirt must be unused and unwashed, with tags and packaging.</li>
      <li>Keep your order receipt or WhatsApp message.</li>
      <li>To start a return, contact us on 03180548919.</li>
      <li>We will refund or exchange the shirt after checking it.</li>
    </ul>
  </>
)
