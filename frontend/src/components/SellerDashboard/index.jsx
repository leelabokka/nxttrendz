import {useCallback, useEffect, useState} from 'react'
import {Link} from 'react-router'
import Header from '../Header'
import {apiFetch} from '../../api'
import './index.css'

const emptyForm = {
  title: '',
  brand: '',
  price: '',
  category: 'Clothing',
  imageUrl: '',
  availability: 'In Stock',
  description: '',
  is_prime: false,
}

const getErrorText = data => {
  if (!data) return 'Something went wrong. Please try again.'
  if (data.detail) return data.detail
  return Object.entries(data)
    .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
    .join(' | ')
}

const SellerDashboard = () => {
  const [products, setProducts] = useState([])
  const [summary, setSummary] = useState({products: 0})
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await apiFetch(
        `/api/seller/products/?page=${page}&search=${encodeURIComponent(search)}`,
      )
      const data = await response.json()
      if (!response.ok) throw new Error(getErrorText(data))
      setProducts(data.results || [])
      setTotalPages(data.total_pages || 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [page, search])

  const loadSummary = useCallback(async () => {
    try {
      const response = await apiFetch('/api/seller/summary/')
      const data = await response.json()
      if (response.ok) setSummary(data)
    } catch {
      // The product list remains usable if summary loading fails.
    }
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  const openAddForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setFormOpen(true)
    setNotice('')
  }

  const openEditForm = async product => {
    setError('')
    setNotice('')
    try {
      const response = await apiFetch(`/api/products/${product.id}/`)
      const data = await response.json()
      if (!response.ok) throw new Error(getErrorText(data))
      setEditingId(product.id)
      setForm({
        title: data.title || '',
        brand: data.brand || '',
        price: data.price || '',
        category: data.category || 'Clothing',
        imageUrl: data.imageUrl || '',
        availability: data.availability || 'In Stock',
        description: data.description || '',
        is_prime: Boolean(data.is_prime),
      })
      setFormOpen(true)
    } catch (err) {
      setError(err.message)
    }
  }

  const changeField = event => {
    const {name, value, type, checked} = event.target
    setForm(current => ({...current, [name]: type === 'checkbox' ? checked : value}))
  }

  const submitProduct = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      ...form,
      price: Number(form.price),
      rating: 0,
    }
    try {
      const response = await apiFetch(
        editingId ? `/api/products/${editingId}/` : '/api/products/',
        {
          method: editingId ? 'PATCH' : 'POST',
          body: JSON.stringify(payload),
        },
      )
      const data = response.status === 204 ? null : await response.json()
      if (!response.ok) throw new Error(getErrorText(data))
      setFormOpen(false)
      setNotice(editingId ? 'Product updated successfully.' : 'Product added successfully.')
      setPage(1)
      if (page === 1) await loadProducts()
      await loadSummary()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteProduct = async product => {
    if (!window.confirm(`Delete "${product.title}"? This action cannot be undone.`)) return
    setError('')
    setNotice('')
    try {
      const response = await apiFetch(`/api/products/${product.id}/`, {method: 'DELETE'})
      if (response.status !== 204) {
        const data = await response.json()
        throw new Error(getErrorText(data))
      }
      setNotice('Product deleted successfully.')
      await loadProducts()
      await loadSummary()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <Header />
      <main className="seller-dashboard">
        <div className="seller-heading-row">
          <div>
            <p className="seller-eyebrow">SELLER WORKSPACE</p>
            <h1>Dashboard</h1>
            <p className="seller-subtitle">Manage your products and keep your store up to date.</p>
          </div>
          <button className="seller-primary-button" type="button" onClick={openAddForm}>
            + Add Product
          </button>
        </div>

        <section className="seller-stat-grid" aria-label="Store overview">
          <article className="seller-stat-card">
            <span className="seller-stat-icon">▦</span>
            <div><p>Total products</p><strong>{summary.products ?? products.length}</strong></div>
          </article>
          <article className="seller-stat-card seller-stat-muted">
            <span className="seller-stat-icon">₹</span>
            <div><p>Revenue</p><strong>—</strong><small>Orders module not added yet</small></div>
          </article>
          <article className="seller-stat-card seller-stat-muted">
            <span className="seller-stat-icon">↗</span>
            <div><p>Orders</p><strong>—</strong><small>Orders module not added yet</small></div>
          </article>
        </section>

        <section className="seller-products-panel">
          <div className="seller-panel-heading">
            <div><h2>My Products</h2><p>View and manage products listed by your seller account.</p></div>
            <label className="seller-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search products or brands"
                value={search}
                onChange={event => {setSearch(event.target.value); setPage(1)}}
              />
            </label>
          </div>

          {notice && <p className="seller-notice" role="status">{notice}</p>}
          {error && <p className="seller-error" role="alert">{error}</p>}

          {formOpen && (
            <form className="seller-product-form" onSubmit={submitProduct}>
              <div className="seller-form-heading">
                <h3>{editingId ? 'Edit product' : 'Add a product'}</h3>
                <button type="button" className="seller-close-button" onClick={() => setFormOpen(false)}>✕</button>
              </div>
              <div className="seller-form-grid">
                <label>Product title<input name="title" value={form.title} onChange={changeField} required /></label>
                <label>Brand<input name="brand" value={form.brand} onChange={changeField} required /></label>
                <label>Price (₹)<input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={changeField} required /></label>
                <label>Category<select name="category" value={form.category} onChange={changeField}><option>Clothing</option><option>Electronics</option><option>Appliances</option><option>Grocery</option><option>Toys</option></select></label>
                <label className="seller-wide-field">Image URL<input name="imageUrl" type="url" value={form.imageUrl} onChange={changeField} required /></label>
                <label>Availability<select name="availability" value={form.availability} onChange={changeField}><option>In Stock</option><option>Out of Stock</option></select></label>
                <label className="seller-wide-field">Description<textarea name="description" rows="3" value={form.description} onChange={changeField} /></label>
                <label className="seller-checkbox"><input name="is_prime" type="checkbox" checked={form.is_prime} onChange={changeField} /> Prime product</label>
              </div>
              <div className="seller-form-actions">
                <button type="button" className="seller-secondary-button" onClick={() => setFormOpen(false)}>Cancel</button>
                <button type="submit" className="seller-primary-button" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button>
              </div>
            </form>
          )}

          {loading ? <p className="seller-loading">Loading your products…</p> : products.length === 0 ? (
            <div className="seller-empty"><div>▦</div><h3>No products found</h3><p>Add your first product or try another search.</p><button className="seller-primary-button" type="button" onClick={openAddForm}>Add Product</button></div>
          ) : (
            <div className="seller-table-wrap">
              <table className="seller-table">
                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id}>
                      <td><div className="seller-product-cell"><img src={product.imageUrl} alt="" /><div><strong>{product.title}</strong><span>{product.brand}</span></div></div></td>
                      <td>{product.category || '—'}</td>
                      <td>₹{Number(product.price).toLocaleString('en-IN')}</td>
                      <td><span className={`seller-stock ${product.availability === 'Out of Stock' ? 'out' : ''}`}>{product.availability || 'In Stock'}</span></td>
                      <td><div className="seller-actions"><button type="button" onClick={() => openEditForm(product)}>Edit</button><button type="button" className="seller-delete" onClick={() => deleteProduct(product)}>Delete</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="seller-pagination">
            <span>Page {page} of {totalPages}</span>
            <div><button type="button" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</button><button type="button" disabled={page >= totalPages} onClick={() => setPage(value => value + 1)}>Next</button></div>
          </div>
        </section>
        <p className="seller-footnote">Seller access is checked by Django. You can manage only products owned by your account. <Link to="/products">Back to shopping</Link></p>
      </main>
    </>
  )
}

export default SellerDashboard
