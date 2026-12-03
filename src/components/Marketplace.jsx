import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { browseDesigns, designs, sellers, money, marketplaceSale } from "../domain/marketplace.js";
import { options } from "../domain/kit.js";
import "./marketplace.css";

const Preview = lazy(() => import("./KitPreview.jsx"));
const defaultFilters = { query: "", plant: "", vessel: "", style: "", price: "", sort: "featured" };
const partLabels = { vessel: "Container", plant: "Plant", ground: "Ground cover", miniature: "Miniature" };

function OrderDemo({ kit, design, seller, sale, close }) {
  const dialog = useRef(null);
  const [done, setDone] = useState(false);
  useEffect(() => { dialog.current.showModal(); }, []);
  return <dialog ref={dialog} className="market-dialog" onClose={close} aria-labelledby="market-order-title">
    <button className="close" aria-label="Close marketplace checkout" onClick={() => dialog.current.close()}>×</button>
    <span className="market-eyebrow">Demo checkout</span>
    <h2 id="market-order-title">{done ? "You’re all set — demo complete." : "Your little world, ready to grow."}</h2>
    {done && <p role="status">No payment was taken and no order was placed. You can keep exploring or try another design.</p>}
    <p><strong>{design.name}</strong> · designed by {design.designer}</p>
    <dl className="market-order-summary">
      {Object.entries(kit).map(([field, value]) => <div key={field}><dt>{partLabels[field]}</dt><dd>{options[field][value][0]}</dd></div>)}
      <div><dt>Sold and shipped by</dt><dd>{seller.name}</dd></div>
      <div><dt>Estimated delivery</dt><dd>{seller.delivery}</dd></div>
      <div><dt>Demo delivery</dt><dd>Included</dd></div>
    </dl>
    <div className="market-order-total"><span>Your total</span><strong>{money(sale.total / 100)}</strong></div>
    <p className="market-fine">This is a shopping demo. No card or delivery details are needed, and nothing will be shipped. Prices and delivery estimates are examples.</p>
    <button className="primary" onClick={() => done ? dialog.current.close() : setDone(true)}>{done ? "Keep exploring" : "Complete demo checkout"}</button>
  </dialog>;
}

export default function Marketplace({ onReady, onStudio }) {
  const [selected, setSelected] = useState(0);
  const [kit, setKit] = useState({ ...designs[0].kit });
  const [sellerId, setSellerId] = useState(sellers[0].id);
  const [checkout, setCheckout] = useState(false);
  const [filters, setFilters] = useState(defaultFilters);
  const results = browseDesigns(filters);
  const filtered = Object.entries(defaultFilters).some(([key, value]) => filters[key] !== value);
  function filterBy(key, value) { setFilters(current => ({ ...current, [key]: value })); }
  const selection = useRef(null);
  const design = designs[selected];
  const seller = sellers.find(item => item.id === sellerId);
  const sale = marketplaceSale(kit, seller);
  useEffect(() => { onReady(); }, [onReady]);
  function choose(index) {
    setSelected(index);
    setKit({ ...designs[index].kit });
    if (matchMedia("(max-width: 900px)").matches) {
      selection.current.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    } else {
      selection.current.scrollTop = 0;
    }
  }
  return <main className="marketplace">
    <div className="market-shopping-layout">
      <section className="market-browse" aria-labelledby="market-designs-title">
        <div className="market-intro">
          <span className="market-eyebrow">The Astranium marketplace</span>
          <h1>A little world.<br /><i>Made yours.</i></h1>
          <p>Find a terrarium you love, make it your own, and get everything you need in one kit.</p>
        </div>
        <form className="market-discovery" role="search" onSubmit={event => event.preventDefault()}>
          <label className="market-search"><span>Find your little world</span><div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg><input type="search" value={filters.query} onChange={event => filterBy("query", event.target.value)} placeholder="Search terrariums, plants or designers…" /></div></label>
          <div className="market-filters">
            <label><span>Plant</span><select value={filters.plant} onChange={event => filterBy("plant", event.target.value)}><option value="">All plants</option>{Object.entries(options.plant).map(([value, [name]]) => <option key={value} value={value}>{name}</option>)}</select></label>
            <label><span>Container</span><select value={filters.vessel} onChange={event => filterBy("vessel", event.target.value)}><option value="">All containers</option>{Object.entries(options.vessel).map(([value, [name]]) => <option key={value} value={value}>{name}</option>)}</select></label>
            <label><span>Style</span><select value={filters.style} onChange={event => filterBy("style", event.target.value)}><option value="">All styles</option>{["Woodland", "Zen", "Colourful"].map(value => <option key={value}>{value}</option>)}</select></label>
            <label><span>Price</span><select value={filters.price} onChange={event => filterBy("price", event.target.value)}><option value="">Any price</option><option value="under55">Under S$55</option><option value="55to65">S$55–65</option><option value="over65">Over S$65</option></select></label>
          </div>
          {filtered && <button type="button" className="market-clear" onClick={() => setFilters(defaultFilters)}>Clear search & filters</button>}
        </form>
        <div className="market-section-heading"><div><h2 id="market-designs-title">Explore terrariums</h2><span role="status">{results.length} of {designs.length} designs</span></div><label className="market-sort"><span>Sort by</span><select value={filters.sort} onChange={event => filterBy("sort", event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A–Z</option></select></label></div>
        <div className="market-designs">{results.map(item =>
          <button className="market-design" key={item.id} aria-pressed={design.id === item.id} aria-controls="market-selection" onClick={() => choose(designs.indexOf(item))}>
            <div className="market-design-photo"><img src={"./marketplace/" + item.id + ".webp"} loading="lazy" alt={item.name + " terrarium design"} /><span>{design.id === item.id ? "Your selection" : "View kit"}</span></div>
            <div className="market-design-copy">
              <div><h3>{item.name}</h3><strong>{money(marketplaceSale(item.kit, sellers[0]).total / 100)}</strong></div>
              <p>By {item.designer}</p><small>{item.description}</small>
              <span className="market-card-detail">{options.plant[item.kit.plant][0]} · {options.vessel[item.kit.vessel][0]}</span>
            </div>
          </button>)}</div>
        {!results.length && <div className="market-empty"><h3>No little worlds found.</h3><p>Try a different plant, a wider budget or fewer search words.</p><button className="primary" onClick={() => setFilters(defaultFilters)}>Show all designs</button></div>}
        <div className="market-shopping-note"><strong>From a little inspiration to your own little forest.</strong><p>Choose a design, swap a plant or container, and preview your kit in 3D before you check out.</p></div>
      </section>

      <aside id="market-selection" ref={selection} className="market-selection" aria-labelledby="market-selected-title">
        <div className="market-selection-heading"><span className="market-eyebrow">Your selection</span><span className="market-pill">Shopping demo</span></div>
        <div className="market-preview">
          <Suspense fallback={<div className="market-preview-loading" role="status">Growing your 3D preview…</div>}><Preview kit={kit} /></Suspense>
        </div>
        <div className="market-config">
          <div className="market-selected-copy" aria-live="polite"><h2 id="market-selected-title">{design.name}</h2><p>Designed by {design.designer}</p><small>{design.description}</small></div>
          <h3 className="market-customise-title">Make it yours</h3>
          <div className="market-fields">{Object.entries(options).map(([field, values]) =>
            <label key={field}><span>{partLabels[field]}</span>
              <select value={kit[field]} onChange={event => setKit({ ...kit, [field]: event.target.value })}>{Object.entries(values).map(([id, [name]]) => <option key={id} value={id}>{name}</option>)}</select>
            </label>)}</div>
          <label className="market-seller-choice"><span>Sold and shipped by</span><select value={sellerId} onChange={event => setSellerId(event.target.value)}>{sellers.map(item => <option key={item.id} value={item.id}>{item.name}{item.extra ? " (+" + money(item.extra) + ")" : ""}</option>)}</select></label>
          <p className="market-delivery">{seller.location} · Estimated delivery: {seller.delivery}</p>
          <div className="market-price" aria-live="polite"><div><small>Your kit total</small><strong>{money(sale.total / 100)}</strong></div><span>Demo delivery included</span></div>
          <button className="primary market-buy" onClick={() => setCheckout(true)}>Try demo checkout</button>
          <button className="text-link market-studio-link" onClick={() => onStudio(kit)}>Open in the full studio</button>
          <p className="market-fine">Sample listings and prices. No payment is taken or order placed.</p>
        </div>
      </aside>
    </div>
    <footer className="market-footer"><span>Astranium · A little closer to nature.</span><span>Marketplace shopping demo</span></footer>
    {checkout && <OrderDemo kit={kit} design={design} seller={seller} sale={sale} close={() => setCheckout(false)} />}
  </main>;
}
