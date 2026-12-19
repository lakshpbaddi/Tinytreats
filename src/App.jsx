import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, Eye, EyeOff, Flower2, Heart, Instagram, Mail, Menu, MessageCircle, Minus, Plus, Trash2,
  Search, Sparkles, X, ZoomIn,
} from 'lucide-react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { categories, products } from './data/products.js';
import { useStore } from './store/StoreContext.jsx';

const whatsAppLink = (message = 'Hi TinyTreats! I would like to know more about your gifts.') =>
  `https://wa.me/919980106051?text=${encodeURIComponent(message)}`;
const instagramDmLink = 'https://ig.me/m/tiny_treats_vb';

function OrderNotice() {
  return (
    <aside className="order-notice">
      <p><strong>Just browsing?</strong> This is a display gallery, not an online checkout. To ask about a design or place an order, contact us on WhatsApp, Instagram DM, or email.</p>
      <a className="button button-whatsapp" href={whatsAppLink()} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Chat on WhatsApp</a>
      <a className="button button-instagram" href={instagramDmLink} target="_blank" rel="noreferrer"><Instagram size={15} /> DM on Instagram</a>
    </aside>
  );
}

function Header() {
  const { user } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="announcement"><Sparkles size={14} /> Thoughtful gifts, made with love <span>Browse the gallery, then contact us to order</span></div>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="TinyTreats home">
          <img className="brand-logo" src="/images/tinytreats-logo.png" alt="" />
          <span><strong>TinyTreats</strong><small>GIFTS THAT FEEL LIKE A HUG</small><small className="brand-location">HUBLI</small></span>
        </Link>
        <button className="icon-button mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/shop" onClick={() => setMenuOpen(false)}>Gallery</NavLink>
          <NavLink to="/builder" onClick={() => setMenuOpen(false)}>Custom design</NavLink>
          <NavLink to="/about" onClick={() => setMenuOpen(false)}>Our story</NavLink>
        </nav>
        <div className="header-actions">
          <Link className="icon-button account-shortcut" to={user ? '/account' : '/login'} aria-label={user ? 'Your account' : 'Log in'}><span className="account-initial">{user ? user.username.slice(0, 1).toUpperCase() : '♡'}</span></Link>
          <a className="button button-whatsapp header-contact" href={whatsAppLink()} target="_blank" rel="noreferrer" aria-label="Message us on WhatsApp"><MessageCircle size={14} /><span>WhatsApp</span></a>
          <a className="button button-instagram header-contact" href={instagramDmLink} target="_blank" rel="noreferrer" aria-label="Send us an Instagram DM"><Instagram size={14} /><span>Instagram</span></a>
        </div>
      </header>
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand"><Link className="brand" to="/" aria-label="TinyTreats home"><img className="brand-logo" src="/images/tinytreats-logo.png" alt="" /><span><strong>TinyTreats</strong><small>GIFTS THAT FEEL LIKE A HUG</small></span></Link><p>Little gifts, beautiful bouquets, and all the thoughtful touches that make someone feel extra loved.</p></div>
        <div className="footer-contact"><h3>Come say hello</h3><div className="footer-contact-links"><a href="mailto:vanibaddi@gmail.com" aria-label="Email vanibaddi@gmail.com"><Mail size={15} /><span>vanibaddi@gmail.com</span></a><a href={whatsAppLink()} target="_blank" rel="noreferrer" aria-label="WhatsApp 9980106051"><MessageCircle size={15} /><span>+91 9980106051</span></a><a href={instagramDmLink} target="_blank" rel="noreferrer" aria-label="Instagram DM @tiny_treats_vb"><Instagram size={15} /><span>@tiny_treats_vb</span></a></div><p className="footer-note">Made with love, delivered with a smile.</p></div>
        <div><h3>A little more</h3><Link to="/shop">Browse the gallery <ArrowRight size={14} /></Link><Link to="/about">Our story <ArrowRight size={14} /></Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 TinyTreats. A little joy goes a long way.</span><span>Thoughtfully wrapped for you ♡</span></div>
    </footer>
  );
}

function ProductCard({ product, compact = false }) {
  const { wishlist, toggleWishlist } = useStore();
  const [notice, setNotice] = useState('');
  const [imageOpen, setImageOpen] = useState(false);
  const isLiked = wishlist.includes(product.id);
  async function onHeartClick() {
    try {
      await toggleWishlist(product.id);
      setNotice(isLiked ? 'Removed from your wishlist' : 'Added to your wishlist');
    } catch (error) {
      setNotice(error.message);
    }
  }
  return (
    <article className={`product-card ${compact ? 'product-card-compact' : ''}`} id={product.id}>
      <button className="product-image-wrap" type="button" onClick={() => setImageOpen(true)} aria-label={`View a larger image of ${product.name}`}>
        <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
      </button>
      <button className={`heart-button ${isLiked ? 'is-liked' : ''}`} aria-label={isLiked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={isLiked} onClick={onHeartClick}>
        <Heart size={17} fill={isLiked ? 'currentColor' : 'none'} />
      </button>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3>{product.name}</h3>
        {!compact && <p>{product.description}</p>}
        <button className="product-view-button" type="button" onClick={() => setImageOpen(true)}><ZoomIn size={15} /> View full image</button>
      </div>
      {notice && <span className="product-status" role="status">{notice}</span>}
      {imageOpen && <ProductImageViewer product={product} onClose={() => setImageOpen(false)} />}
    </article>
  );
}

function ProductImageViewer({ product, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="image-viewer"
      aria-labelledby="image-viewer-title"
      onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <button className="image-viewer-close icon-button" type="button" aria-label="Close image viewer" onClick={onClose}><X size={21} /></button>
      <img className="image-viewer-photo" src={product.image} alt={product.name} />
      <div className="image-viewer-info">
        <span className="product-category">{product.category}</span>
        <h2 id="image-viewer-title">{product.name}</h2>
        <p>{product.description}</p>
        <div className="image-viewer-actions">
          <a className="button button-whatsapp" href={whatsAppLink(`Hi TinyTreats! I would like to ask about "${product.name}".`)} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Ask on WhatsApp</a>
          <a className="button button-instagram" href={instagramDmLink} target="_blank" rel="noreferrer"><Instagram size={15} /> DM on Instagram</a>
          <a className="button button-dark" href={`mailto:vanibaddi@gmail.com?subject=${encodeURIComponent(`Enquiry about ${product.name}`)}`}>Email us <ArrowRight size={15} /></a>
        </div>
      </div>
    </dialog>
  );
}

function SectionHeading({ eyebrow, title, link, to = '/shop' }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div>{link && <Link className="text-link" to={to}>{link}<ArrowRight size={15} /></Link>}</div>;
}

function HomePage() {
  const featured = products.slice(0, 4);
  const heroProducts = [products[0], products[4], products[6], products[13]];
  const [heroIndex, setHeroIndex] = useState(0);
  const heroProduct = heroProducts[heroIndex];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroProducts.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [heroProducts.length]);

  return (
    <>
      <main>
        <section className="hero">
          <div className="hero-copy"><span className="eyebrow"><Sparkles size={14} /> A little something, just because</span><h1>Little gifts,<br />beautiful bouquets,<br /><em>big feelings.</em></h1><p>Thoughtful little treats to make every moment feel a bit more special.</p><div className="hero-buttons"><Link className="button button-dark" to="/shop">Explore the gallery <ArrowRight size={16} /></Link><Link className="text-link hero-link" to="/about">Get to know us</Link></div><div className="hero-note"><span className="avatar-stack"><i>♡</i><i>✿</i><i>☺</i></span><span>Loved a little more by <strong>2,000+</strong> happy gifters</span></div></div>
          <div className="hero-art">
            <img key={heroProduct.id} className="hero-main-image" src={heroProduct.image} alt={heroProduct.name} />
            <div className="floating-note"><span>♡</span><span>Picked just for you<small>Thoughtfully wrapped</small></span></div>
            <div className="hero-seal"><span>MADE<br />WITH<br />LOVE</span><Heart size={17} /></div>
            <div className="hero-image-controls" aria-label="Featured gift images">
              <button type="button" aria-label="Previous featured image" onClick={() => setHeroIndex((current) => (current - 1 + heroProducts.length) % heroProducts.length)}><ArrowLeft size={14} /></button>
              <span aria-live="polite">{heroIndex + 1} / {heroProducts.length}</span>
              <button type="button" aria-label="Next featured image" onClick={() => setHeroIndex((current) => (current + 1) % heroProducts.length)}><ArrowRight size={14} /></button>
            </div>
          </div>
        </section>
        <div className="section"><OrderNotice /></div>
        <section className="trust-strip"><div><Flower2 size={18} /><span>Fresh blooms, always</span></div><div><Heart size={17} /><span>Thoughtfully made</span></div><div><Mail size={17} /><span>Made personal for you</span></div><div><Sparkles size={17} /><span>A little joy, always</span></div></section>
        <section className="section section-featured"><SectionHeading eyebrow="A few favourites" title="Little things, big smiles" link="View the gallery" /><div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div></section>
        <section className="collection-section"><div className="section-heading"><div><span className="eyebrow">For every kind of lovely</span><h2>Find their kind of happy</h2></div><Link className="text-link" to="/shop">Explore all <ArrowRight size={15} /></Link></div><div className="collection-grid">
          {[
            { label: 'Flowers, freshly picked', caption: 'For the flower person', className: 'collection-rose', category: 'Fresh Flowers', img: products[2] },
            { label: 'Something sweet', caption: 'For the sweet tooth', className: 'collection-sweet', category: 'Chocolate Bouquets', img: products[6] },
            { label: 'The whole happy hamper', caption: 'For the extra-special days', className: 'collection-gift', category: 'Gift Hampers', img: products[13] },
          ].map((item) => <Link className={`collection-card ${item.className}`} key={item.label} to={`/shop?category=${encodeURIComponent(item.category)}`}><img src={item.img.image} alt="" loading="lazy" /><div><span>{item.caption}</span><h3>{item.label}</h3><b>Explore <ArrowRight size={14} /></b></div></Link>)}
        </div></section>
        <section className="section all-treats-section"><SectionHeading eyebrow="A whole lot of happy" title="Good things, gathered for you" link="Browse the gallery" /><div className="category-pills">{categories.slice(1).map((category) => <Link key={category} className="category-pill" to={`/shop?category=${encodeURIComponent(category)}`}><span className="category-dot">✿</span>{category}<ArrowRight size={14} /></Link>)}</div></section>
        <section className="newsletter"><span className="eyebrow">A note from us to you</span><h2>Little happy things, in your inbox.</h2><p>New treats, thoughtful ideas, and a little extra love.</p><a className="button button-dark" href="mailto:vanibaddi@gmail.com">Write us a little hello <ArrowRight size={15} /></a></section>
      </main>
      <Footer />
    </>
  );
}

function ShopPage() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initial = searchParams.get('category');
  const [activeCategory, setActiveCategory] = useState(categories.includes(initial) ? initial : 'All treats');
  const filtered = activeCategory === 'All treats' ? products : products.filter((product) => product.category === activeCategory);
  return (
    <><main className="page-shell"><div className="page-intro"><span className="eyebrow">A little something for everyone</span><h1>Our gift gallery</h1><p>Explore our flowers, sweet surprises, and thoughtful gift designs. Tap any photo to see it up close.</p><Link className="button button-dark builder-gallery-link" to="/builder">Create a custom design <ArrowRight size={15} /></Link></div>
      <OrderNotice />
      <div className="shop-toolbar"><div className="filter-pills" aria-label="Filter products by category">{categories.map((category) => <button key={category} className={`filter-pill ${activeCategory === category ? 'filter-active' : ''}`} onClick={() => setActiveCategory(category)}>{category}</button>)}</div><span className="result-count">{filtered.length} lovely {filtered.length === 1 ? 'thing' : 'things'}</span></div>
      {filtered.length > 0 ? <div className="product-grid shop-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="empty-state">No treats in this collection just yet.</p>}
    </main><Footer /></>
  );
}

const builderSteps = ['Gift type', 'Flowers', 'Details', 'Your note'];
const builderOptions = {
  giftTypes: [
    { id: 'luxury-box', name: 'Luxury Box', price: 18, emoji: '🎁', tags: ['wedding', 'romance', 'red-pink', 'monochromatic'] },
    { id: 'traditional-basket', name: 'Traditional Basket', price: 12, emoji: '🧺', tags: ['birthday', 'thank-you', 'warm', 'pastel'] },
    { id: 'glass-vase', name: 'Glass Vase', price: 15, emoji: '🏺', tags: ['wedding', 'sympathy', 'monochromatic', 'pastel'] },
    { id: 'gift-bag', name: 'Gift Bag', price: 8, emoji: '🛍️', tags: ['birthday', 'thank-you', 'warm', 'red-pink'] },
  ],
  flowers: [
    { id: 'roses', name: 'Roses', price: 12, emoji: '🌹', tags: ['romance', 'wedding', 'red-pink', 'pastel'] },
    { id: 'lilies', name: 'Lilies', price: 10, emoji: '🌸', tags: ['sympathy', 'wedding', 'monochromatic', 'pastel'] },
    { id: 'orchids', name: 'Orchids', price: 16, emoji: '🌺', tags: ['wedding', 'romance', 'monochromatic', 'warm'] },
    { id: 'tulips', name: 'Tulips', price: 9, emoji: '🌷', tags: ['birthday', 'thank-you', 'pastel', 'warm'] },
    { id: 'carnations', name: 'Carnations', price: 8, emoji: '💐', tags: ['birthday', 'thank-you', 'red-pink', 'pastel'] },
    { id: 'sunflowers', name: 'Sunflowers', price: 9, emoji: '🌻', tags: ['birthday', 'thank-you', 'warm'] },
  ],
  styles: [
    { id: 'hand-tied', name: 'Hand-tied', price: 0, emoji: '💐', tags: ['birthday', 'romance', 'warm'] },
    { id: 'cascade', name: 'Cascade', price: 14, emoji: '🌿', tags: ['wedding', 'romance', 'monochromatic'] },
    { id: 'round', name: 'Round', price: 5, emoji: '🌼', tags: ['birthday', 'thank-you', 'pastel'] },
    { id: 'posy', name: 'Posy', price: 0, emoji: '🌷', tags: ['sympathy', 'thank-you', 'pastel'] },
    { id: 'box-arrangement', name: 'Box Arrangement', price: 10, emoji: '🌹', tags: ['romance', 'wedding', 'red-pink'] },
  ],
  colors: [
    { id: 'pastel-pink', name: 'Pastel Pink', color: '#e8a9bd', tags: ['romance', 'wedding', 'pastel', 'red-pink'] },
    { id: 'ruby-red', name: 'Ruby Red', color: '#a82b47', tags: ['romance', 'red-pink', 'monochromatic'] },
    { id: 'sunset-orange', name: 'Sunset Orange', color: '#e98347', tags: ['birthday', 'warm'] },
    { id: 'pure-white', name: 'Pure White', color: '#f4eee4', tags: ['wedding', 'sympathy', 'monochromatic', 'pastel'] },
    { id: 'royal-blue', name: 'Royal Blue', color: '#426caa', tags: ['birthday', 'monochromatic'] },
  ],
  wrapping: [
    { id: 'burlap', name: 'Burlap', price: 3, emoji: '🪴', tags: ['warm', 'birthday'] },
    { id: 'satin-silk', name: 'Satin Silk Ribbon', price: 6, emoji: '🎀', tags: ['romance', 'wedding', 'red-pink', 'pastel'] },
    { id: 'gold-foil', name: 'Gold Foil Trim', price: 8, emoji: '✨', tags: ['birthday', 'warm'] },
    { id: 'cellophane', name: 'Cellophane', price: 2, emoji: '🫧', tags: ['thank-you', 'pastel'] },
  ],
  extras: [
    { id: 'fairy-lights', name: 'Fairy Lights', price: 8, emoji: '✨', tags: ['romance', 'wedding', 'warm'] },
    { id: 'scented-candle', name: 'Scented Candle', price: 10, emoji: '🕯️', tags: ['thank-you', 'sympathy', 'pastel'] },
    { id: 'mini-teddy', name: 'Mini Teddy Bear', price: 12, emoji: '🧸', tags: ['birthday', 'romance', 'red-pink'] },
    { id: 'foil-balloons', name: 'Foil Balloons', price: 9, emoji: '🎈', tags: ['birthday', 'warm'] },
    { id: 'chocolates', name: 'Premium Chocolates', price: 14, emoji: '🍫', tags: ['birthday', 'romance', 'thank-you'] },
  ],
};

const occasionFilters = [
  ['all', 'All occasions'], ['birthday', 'Birthday'], ['romance', 'Romance'], ['wedding', 'Wedding'], ['sympathy', 'Sympathy'],
];
const themeFilters = [
  ['all', 'All colours'], ['red-pink', 'Red / Pink'], ['pastel', 'Pastel'], ['warm', 'Warm'], ['monochromatic', 'Monochromatic'],
];
const budgetFilters = [
  ['all', 'Any budget'], ['under-30', 'Under $30'], ['30-60', '$30–$60'], ['over-60', '$60+'],
];
const occasionMessages = {
  birthday: 'Happy Birthday! Wishing you a day filled with joy and lovely surprises.',
  romance: 'You make every day feel special. Sending you all my love.',
  wedding: 'Wishing you a lifetime of love, laughter, and beautiful memories.',
  sympathy: 'Thinking of you and sending warmth and care.',
  thanks: 'Thank you for being so wonderful. This little surprise is for you!',
};
function CustomBuilderPage() {
  const { user, saveCustomDesign } = useStore();
  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState('all');
  const [theme, setTheme] = useState('all');
  const [budget, setBudget] = useState('all');
  const [search, setSearch] = useState('');
  const [selections, setSelections] = useState({
    giftType: 'luxury-box',
    flowers: ['roses'],
    style: 'hand-tied',
    primaryColor: 'pastel-pink',
    secondaryColor: 'pure-white',
    wrapping: 'satin-silk',
    extras: [],
  });
  const [note, setNote] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  const filteredOptions = (options, group) => options.filter((option) => {
    const matchesSearch = option.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesOccasion = occasion === 'all' || option.tags.includes(occasion);
    const matchesTheme = theme === 'all' || option.tags.includes(theme);
    const groupSelection = {
      giftTypes: selections.giftType,
      flowers: selections.flowers,
      styles: selections.style,
      colors: [],
      wrapping: selections.wrapping,
      extras: selections.extras,
    }[group];
    const currentGroupPrice = (Array.isArray(groupSelection) ? groupSelection : [groupSelection])
      .map((id) => builderOptions[group].find((item) => item.id === id)?.price || 0)
      .reduce((sum, price) => sum + price, 0);
    const isSelected = Array.isArray(groupSelection) ? groupSelection.includes(option.id) : groupSelection === option.id;
    const optionPrice = option.price || 0;
    const projectedTotal = group === 'flowers' || group === 'extras'
      ? total + (isSelected ? -optionPrice : optionPrice)
      : total - currentGroupPrice + optionPrice;
    const matchesBudget = budget === 'all'
      || (budget === 'under-30' && projectedTotal < 30)
      || (budget === '30-60' && projectedTotal >= 30 && projectedTotal <= 60)
      || (budget === 'over-60' && projectedTotal > 60);
    return matchesSearch && matchesOccasion && matchesTheme && matchesBudget;
  });

  const choose = (key, value) => {
    setSelections((current) => ({ ...current, [key]: value }));
  };
  const toggleMany = (key, value) => {
    setSelections((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
    }));
  };
  const getOption = (group, id) => builderOptions[group].find((option) => option.id === id);
  const chosenFlowers = selections.flowers.map((id) => getOption('flowers', id)).filter(Boolean);
  const chosenExtras = selections.extras.map((id) => getOption('extras', id)).filter(Boolean);
  const giftType = getOption('giftTypes', selections.giftType);
  const style = getOption('styles', selections.style);
  const primaryColor = getOption('colors', selections.primaryColor);
  const secondaryColor = getOption('colors', selections.secondaryColor);
  const wrapping = getOption('wrapping', selections.wrapping);
  const total = (giftType?.price || 0) + chosenFlowers.reduce((sum, item) => sum + item.price, 0)
    + (style?.price || 0) + (wrapping?.price || 0) + chosenExtras.reduce((sum, item) => sum + item.price, 0);
  const title = `Custom ${primaryColor?.name || ''} ${chosenFlowers.map((item) => item.name === 'Lilies' ? 'Lily' : item.name.replace(/s$/, '')).join(' & ')} ${style?.name || ''} ${giftType?.name || ''}`
    .replace(/\s+/g, ' ').trim();
  const design = {
    title,
    selections,
    options: { giftType, flowers: chosenFlowers, style, primaryColor, secondaryColor, wrapping, extras: chosenExtras },
    note,
    estimate: total,
    savedAt: new Date().toISOString(),
  };
  const emailBody = [
    `Hello TinyTreats, I'd like to enquire about this custom design: ${title}.`,
    `Estimated price: $${total.toFixed(2)}`,
    `Gift type: ${giftType?.name || ''}`,
    `Flowers: ${chosenFlowers.map((item) => item.name).join(', ') || 'None selected'}`,
    `Style: ${style?.name || ''}`,
    `Colours: ${primaryColor?.name || ''} and ${secondaryColor?.name || ''}`,
    `Wrapping: ${wrapping?.name || ''}`,
    `Extras: ${chosenExtras.map((item) => item.name).join(', ') || 'None'}`,
    `Occasion: ${occasion === 'all' ? 'Not specified' : occasion}`,
    `Special instructions: ${note || 'None'}`,
  ].join('\n');

  async function saveDesign() {
    setSaveMessage('');
    setSaveError('');
    if (!user) {
      setSaveError('Please log in to save this design to your profile.');
      return;
    }
    setSaving(true);
    try {
      await saveCustomDesign({ title, selections, note, estimate: total });
      setSaveMessage('Design saved to your profile.');
    } catch (error) {
      setSaveError(`Could not save this design: ${error.message}`);
    } finally {
      setSaving(false);
    }
  }

  function renderCards(group, selected, onSelect, multiple = false) {
    const options = filteredOptions(builderOptions[group], group);
    if (!options.length) return <p className="builder-no-results">No matching options. Try adjusting the filters or search.</p>;
    return <div className="builder-choice-grid">
      {options.map((option) => {
        const active = multiple ? selected.includes(option.id) : selected === option.id;
        return <button
          className={`builder-choice ${active ? 'builder-choice-active' : ''}`}
          key={option.id}
          type="button"
          aria-pressed={active}
          onClick={() => multiple ? onSelect(option.id) : onSelect(option.id)}
        >
          <span className="builder-choice-art" style={option.color ? { '--choice-color': option.color } : undefined}>
            {option.color ? <i /> : <span aria-hidden="true">{option.emoji}</span>}
            {active && <Check size={15} className="builder-choice-check" />}
          </span>
          <span className="builder-choice-name">{option.name}</span>
        </button>;
      })}
    </div>;
  }

  return (
    <>
      <main className="builder-page">
        <div className="builder-heading">
          <span className="eyebrow"><Sparkles size={13} /> Made just for them</span>
          <h1>Build your little <em>something.</em></h1>
          <p>Choose the details, make it yours, then contact us to enquire or place your order.</p>
        </div>
        <OrderNotice />
        <div className="builder-filterbar">
          <label><span>Occasion</span><select value={occasion} onChange={(event) => setOccasion(event.target.value)}>{occasionFilters.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label><span>Colour theme</span><select value={theme} onChange={(event) => setTheme(event.target.value)}>{themeFilters.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label><span>Budget</span><select value={budget} onChange={(event) => setBudget(event.target.value)}>{budgetFilters.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="builder-search"><span>Find a detail</span><span className="builder-search-input"><Search size={16} /><input type="search" placeholder="Search flowers, extras..." value={search} onChange={(event) => setSearch(event.target.value)} /></span></label>
        </div>
        <div className="builder-layout">
          <section className="builder-controls" aria-label="Customize your gift">
            <nav className="builder-steps" aria-label="Builder steps">
              {builderSteps.map((label, index) => <button key={label} type="button" className={`builder-step ${step === index ? 'builder-step-active' : ''}`} aria-current={step === index ? 'step' : undefined} onClick={() => setStep(index)}><span>{index + 1}</span>{label}</button>)}
            </nav>
            {step === 0 && <section className="builder-section"><span className="eyebrow">Step 1 · The foundation</span><h2>Choose a gift style</h2><p>Start with the perfect way to present your flowers.</p>{renderCards('giftTypes', selections.giftType, (value) => choose('giftType', value))}</section>}
            {step === 1 && <section className="builder-section"><span className="eyebrow">Step 2 · The blooms</span><h2>Pick your flowers & palette</h2><p>Choose one or more blooms, a style, and two colours.</p><h3>Flower types <small>Select all that you love</small></h3>{renderCards('flowers', selections.flowers, (value) => toggleMany('flowers', value), true)}<h3>Bouquet style</h3>{renderCards('styles', selections.style, (value) => choose('style', value))}<h3>Primary colour</h3>{renderCards('colors', selections.primaryColor, (value) => choose('primaryColor', value))}<h3>Secondary colour</h3>{renderCards('colors', selections.secondaryColor, (value) => choose('secondaryColor', value))}</section>}
            {step === 2 && <section className="builder-section"><span className="eyebrow">Step 3 · The little details</span><h2>Add the finishing touches</h2><p>Wrap it beautifully and add a little extra magic.</p><h3>Ribbons & wrapping</h3>{renderCards('wrapping', selections.wrapping, (value) => choose('wrapping', value))}<h3>Lovely extras <small>Optional · choose any</small></h3>{renderCards('extras', selections.extras, (value) => toggleMany('extras', value), true)}</section>}
            {step === 3 && <section className="builder-section"><span className="eyebrow">Step 4 · From the heart</span><h2>Add your personal note</h2><p>Share a message, special request, or any little detail we should know.</p><div className="occasion-tags">{[['birthday', 'Happy Birthday'], ['romance', 'Anniversary'], ['sympathy', 'Get Well Soon'], ['thanks', 'Thank You']].map(([key, label]) => <button type="button" key={key} onClick={() => setNote(occasionMessages[key])}>{label}</button>)}</div><label className="builder-note-label" htmlFor="custom-note">Your message & special instructions</label><textarea id="custom-note" maxLength={300} rows={6} placeholder="Tell us what you have in mind..." value={note} onChange={(event) => setNote(event.target.value)} /><span className="builder-char-count">{note.length}/300 characters</span></section>}
            <div className="builder-step-actions">
              <button className="button button-outline" type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))}><ArrowRight className="builder-back-icon" size={15} /> Back</button>
              {step < builderSteps.length - 1 && <button className="button button-dark" type="button" onClick={() => setStep((current) => Math.min(builderSteps.length - 1, current + 1))}>Next step <ArrowRight size={15} /></button>}
            </div>
          </section>
          <aside className="builder-preview">
            <div className="builder-preview-top"><span className="eyebrow"><Flower2 size={13} /> Your little creation</span><span className="builder-live"><i /> Live preview</span></div>
            <div className="builder-preview-art" style={{ '--primary-color': primaryColor?.color, '--secondary-color': secondaryColor?.color }}>
              <img src={products[5].image} alt="TinyTreats chocolate bouquet wrapped with pink paper and a ribbon" />
              <span className="builder-color-orb builder-color-orb-primary" /><span className="builder-color-orb builder-color-orb-secondary" />
              <div className="builder-preview-flower-tags">{chosenFlowers.slice(0, 3).map((flower) => <span key={flower.id}>{flower.emoji} {flower.name}</span>)}</div>
              <div className="builder-preview-label"><span>{giftType?.emoji}</span><span>{giftType?.name}<small>{style?.name} arrangement</small></span></div>
            </div>
            <div className="builder-preview-body">
              <span className="product-category">YOUR CUSTOM DESIGN</span>
              <h2>{title || 'Your custom bouquet'}</h2>
              <div className="builder-preview-tags">{chosenFlowers.map((flower) => <span key={flower.id}>{flower.emoji} {flower.name}</span>)}<span><i style={{ background: primaryColor?.color }} />{primaryColor?.name}</span><span><i style={{ background: secondaryColor?.color }} />{secondaryColor?.name}</span></div>
              {saveError && <p className="builder-error" role="alert">{saveError}</p>}
              {saveMessage && <p className="builder-success" role="status">{saveMessage}</p>}
              <div className="builder-cta">
                <button className="button button-outline" type="button" onClick={saveDesign} disabled={saving}>{saving ? 'Saving…' : 'Save design'}</button>
                <a className="button button-dark" href={`mailto:vanibaddi@gmail.com?subject=${encodeURIComponent(`Custom gift enquiry: ${title}`)}&body=${encodeURIComponent(emailBody)}`}>Email us <ArrowRight size={15} /></a>
                <a className="button button-whatsapp" href={whatsAppLink(emailBody)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>
                <a className="button button-instagram" href={instagramDmLink} target="_blank" rel="noreferrer"><Instagram size={14} /> Instagram DM</a>
              </div>
              {saveError && !user && <p className="builder-login-prompt"><Link to="/login">Log in</Link> or <Link to="/register">create an account</Link> to keep designs in your profile.</p>}
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

const services = [
  ['Fresh Flower Bouquets', 'Seasonal flowers, gathered fresh and arranged with a little extra love.'],
  ['Artificial Flower Bouquets', 'Lovely, lifelike blooms to brighten their home for longer.'],
  ['Customized Bouquets', 'Tell us their favourite colours and flowers; we will make it personal.'],
  ['Chocolate Bouquets', 'A bouquet with a delicious little twist, made for chocolate lovers.'],
  ['Gift Hampers', 'A hand-picked mix of treats, keepsakes, and tiny happy surprises.'],
  ['Special Occasion Gift Sets', 'Thoughtful bundles for birthdays, anniversaries, and the just-because days.'],
];

function AboutPage() {
  const [openService, setOpenService] = useState(0);
  return (
    <><main className="page-shell about-page"><section className="about-hero"><div className="about-copy"><span className="eyebrow">A little hello from us</span><h1>Small gifts.<br /><em>Big, warm feelings.</em></h1><p>We believe the best gifts don't need a reason. TinyTreats began with one simple idea: a thoughtful little surprise can turn an ordinary day into one worth remembering.</p><p>Every bouquet is put together with care, every treat is picked with love, and every parcel is wrapped as if it were going to someone special. Because it is.</p><Link className="button button-dark" to="/shop">Find a little something <ArrowRight size={15} /></Link></div><div className="about-image"><img src={products[1].image} alt="A thoughtfully arranged TinyTreats bouquet" /><span className="image-caption">Made with love, always ♡</span></div></section>
      <section className="service-section"><div className="service-intro"><span className="eyebrow">The lovely little details</span><h2>How can we make<br />their day?</h2><p>Every treat is made to feel personal. Here's a peek at what we love to do.</p><span className="service-flower">✿</span></div><div className="service-list">{services.map(([title, detail], index) => <div className={`service-item ${openService === index ? 'service-open' : ''}`} key={title}><button aria-expanded={openService === index} onClick={() => setOpenService(openService === index ? -1 : index)}><span className="service-number">0{index + 1}</span><span>{title}</span>{openService === index ? <Minus size={16} /> : <Plus size={16} />}</button>{openService === index && <p>{detail}</p>}</div>)}</div></section></main><Footer /></>
  );
}

function AccountPage() {
  const {
    user, signOut, wishlist, savedDesigns, savedDesignsError, deleteSavedDesign,
  } = useStore();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [designError, setDesignError] = useState('');
  const likedProducts = products.filter((product) => wishlist.includes(product.id));
  async function logout() {
    try {
      await signOut();
      navigate('/');
    } catch (requestError) {
      setError(requestError.message);
    }
  }
  async function removeDesign(id) {
    setDesignError('');
    try {
      await deleteSavedDesign(id);
    } catch (requestError) {
      setDesignError(requestError.message);
    }
  }
  return (
    <>
      <main className="page-shell account-page">
        <div className="account-welcome">
          <span className="eyebrow">Your little corner</span>
          <h1>Lovely to see you, {user.username} <span>♡</span></h1>
          <p>Your details, favourite treats, and a little bit of happy.</p>
        </div>
        <div className="account-layout">
          <section className="account-card profile-card">
            <div className="profile-avatar">{user.username.slice(0, 1).toUpperCase()}</div>
            <h2>Your details</h2>
            <div className="profile-detail"><span>Username</span><strong>{user.username}</strong></div>
            <div className="profile-detail"><span>Email</span><strong>{user.email}</strong></div>
            <div className="profile-detail"><span>Phone number</span><strong>{user.phone}</strong></div>
            <div className="profile-detail"><span>Password</span><strong aria-label="Password hidden">••••••••••</strong></div>
            <p className="profile-private"><Check size={14} /> Your details are safely tucked away.</p>
            <button className="button button-outline logout-button" onClick={logout}>Log out <ArrowRight size={15} /></button>
            {error && <p className="form-error" role="alert">{error}</p>}
          </section>
          <section className="account-card liked-card">
            <div className="liked-heading">
              <div><span className="eyebrow">Saved for a happy day</span><h2>Your liked things <Heart size={19} fill="currentColor" /></h2></div>
              <span className="liked-count">{likedProducts.length} saved</span>
            </div>
            {likedProducts.length
              ? <div className="liked-grid">{likedProducts.map((product) => <ProductCard key={product.id} product={product} compact />)}</div>
              : <div className="empty-wishlist"><span>♡</span><h3>A little space for lovely things</h3><p>Tap a heart on anything you love, and it will be saved here.</p><Link className="button button-dark" to="/shop">Find your favourites <ArrowRight size={15} /></Link></div>}
          </section>
          <section className="account-card saved-designs-card">
            <div className="liked-heading">
              <div><span className="eyebrow">Made just for you</span><h2>Your custom designs <Sparkles size={18} /></h2></div>
              <span className="liked-count">{savedDesigns.length} saved</span>
            </div>
            {savedDesignsError && <p className="form-error" role="alert">Could not load your saved designs: {savedDesignsError}</p>}
            {designError && <p className="form-error" role="alert">{designError}</p>}
            {savedDesigns.length
              ? <div className="saved-design-grid">{savedDesigns.map((design) => (
                <article className="saved-design-item" key={design.id}>
                  <div><span className="eyebrow">Custom gift</span><h3>{design.title}</h3></div>
                  <p>{design.note || 'No personal note added.'}</p>
                  <div className="saved-design-meta"><span>Estimate ${design.estimate.toFixed(2)}</span><span>{new Date(design.createdAt).toLocaleDateString()}</span></div>
                  <button className="saved-design-remove" type="button" onClick={() => removeDesign(design.id)}><Trash2 size={14} /> Remove</button>
                </article>
              ))}</div>
              : !savedDesignsError && <div className="empty-wishlist saved-design-empty"><span>✿</span><h3>Your ideas, saved here</h3><p>Save a custom design from the builder and it will be waiting in your profile.</p><Link className="button button-dark" to="/builder">Create a custom design <ArrowRight size={15} /></Link></div>}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

function PasswordInput({ value, onChange, name = 'password', autoComplete = 'new-password', placeholder = 'At least 8 characters', minLength }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-input-wrap">
      <input type={visible ? 'text' : 'password'} name={name} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} required minLength={minLength} maxLength={72} />
      <button className="password-visibility" type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function PasswordField({ value, onChange, name = 'password', autoComplete = 'new-password' }) {
  const checks = [
    ['At least 8 characters', value.length >= 8],
    ['One uppercase letter', /[A-Z]/.test(value)],
    ['One lowercase letter', /[a-z]/.test(value)],
    ['One number', /[0-9]/.test(value)],
  ];
  return <label className="form-field"><span>Password</span><PasswordInput name={name} value={value} onChange={onChange} autoComplete={autoComplete} minLength={8} /><span className="password-checks" aria-live="polite">{checks.map(([label, passed]) => <span className={passed ? 'password-check-passed' : ''} key={label}><span aria-hidden="true">{passed ? '✓' : '○'}</span> {label}</span>)}</span></label>;
}

function AuthLayout({ children, type }) {
  return <main className="auth-shell"><Link className="auth-wordmark" to="/" aria-label="TinyTreats home"><img className="auth-logo" src="/images/tinytreats-logo.png" alt="TinyTreats" /></Link><section className="auth-card"><span className="auth-heading-icon">{type === 'login' ? <Heart size={18} /> : <Sparkles size={18} />}</span>{children}</section><Link className="auth-home-link" to="/">← Back to the happy place</Link></main>;
}

function LoginPage() {
  const { signIn, authLoading } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn({ email, password });
      navigate('/account');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }
  if (authLoading) return <AuthLayout type="login"><p className="loading-note">A little moment…</p></AuthLayout>;
  return <AuthLayout type="login"><span className="eyebrow">Welcome back, lovely</span><h1>Log in</h1><p className="auth-subtitle">Your little happy place is just a step away.</p><form className="auth-form" onSubmit={submit}><label className="form-field"><span>Email</span><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" maxLength={254} required /></label><label className="form-field"><span>Password</span><PasswordInput value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Your password" /></label><a className="forgot-link" href="mailto:vanibaddi@gmail.com?subject=Password%20help">Forgot your password?</a>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-pink auth-submit" disabled={submitting}>{submitting ? 'One little moment…' : 'Log in'} <ArrowRight size={15} /></button></form><p className="auth-switch">New to TinyTreats? <Link to="/register">Make an account</Link></p></AuthLayout>;
}

function RegisterPage() {
  const { signIn, authLoading } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(form, '/api/auth/register');
      navigate('/account');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }
  if (authLoading) return <AuthLayout type="register"><p className="loading-note">A little moment…</p></AuthLayout>;
  return <AuthLayout type="register"><span className="eyebrow">Let's make it a little more personal</span><h1>Come on in</h1><p className="auth-subtitle">Create an account for your favourite little things.</p><form className="auth-form" onSubmit={submit}><label className="form-field"><span>Your name</span><input name="username" autoComplete="username" value={form.username} onChange={update} placeholder="What should we call you?" minLength={2} maxLength={40} required /></label><label className="form-field"><span>Email</span><input name="email" type="email" autoComplete="email" value={form.email} onChange={update} placeholder="you@example.com" maxLength={254} required /></label><label className="form-field"><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={update} placeholder="+91 98765 43210" minLength={7} maxLength={24} required /></label><PasswordField value={form.password} onChange={update} />{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-pink auth-submit" disabled={submitting}>{submitting ? 'Making a little space…' : 'Create my account'} <ArrowRight size={15} /></button></form><p className="auth-switch">Already one of us? <Link to="/login">Log in</Link></p></AuthLayout>;
}

function RouteViews() {
  const { user, authLoading } = useStore();
  if (authLoading) return <div className="loading-screen">A little moment…</div>;
  return <Routes><Route path="/" element={<HomePage />} /><Route path="/shop" element={<ShopPage />} /><Route path="/builder" element={<CustomBuilderPage />} /><Route path="/about" element={<AboutPage />} /><Route path="/login" element={user ? <Navigate to="/account" replace /> : <LoginPage />} /><Route path="/register" element={user ? <Navigate to="/account" replace /> : <RegisterPage />} /><Route path="/account" element={user ? <AccountPage /> : <Navigate to="/login" replace />} /><Route path="*" element={<main className="page-shell not-found"><span className="eyebrow">A tiny detour</span><h1>We couldn't find that little page.</h1><Link className="button button-dark" to="/">Back to the happy place <ArrowRight size={15} /></Link></main>} /></Routes>;
}

export default function App() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  return <div className="app-shell min-h-screen">{!isAuthPage && <Header />}<RouteViews /></div>;
}
