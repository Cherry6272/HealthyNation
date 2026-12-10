import { useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, Check, Clock3, Dumbbell, Instagram, Leaf, MapPin, Menu, ShoppingBag, X, Zap } from "lucide-react";
import { ProfileMenu } from "./components/ProfileMenu";
import { LoginPage } from "./pages/LoginPage";
import { CustomerPortal } from "./pages/CustomerPortal";
import { AuthGate } from "./pages/ConsoleWorkspace";

const dishes = [
  { name: "Berry Vanilla Whey Oats", tag: "BREAKFAST / 32G PROTEIN", price: "₹249", macro: "32g protein · 410 kcal", description: "Creamy oats, vanilla whey, berries, toasted seeds.", tone: "berry", category: "OATS" },
  { name: "Creamy Paneer Burrito Bowl", tag: "SIGNATURE BOWL / 38G PROTEIN", price: "₹329", macro: "38g protein · 520 kcal", description: "Smoky paneer, brown rice, greens, house salsa.", tone: "bowl", category: "BOWLS" },
  { name: "Cold Brew Protein Shake", tag: "POST-WORKOUT / 28G PROTEIN", price: "₹229", macro: "28g protein · 260 kcal", description: "Cold brew, cocoa, whey and a little sea salt.", tone: "shake", category: "SHAKES" },
  { name: "Mango Electrolyte Cooler", tag: "HYDRATION / REFRESH", price: "₹169", macro: "Natural fruit · Hydration", description: "Real mango, citrus and a bright electrolyte finish.", tone: "mango", category: "DRINKS" }
];
const plans = [
  { name: "STARTER", pay: "₹3,000", bonus: "+₹200", total: "₹3,200", note: "A little more room to build the habit." },
  { name: "REGULAR", pay: "₹6,000", bonus: "+₹700", total: "₹6,700", note: "For the everyday Healthy Nation regular.", featured: true },
  { name: "COMMITTED", pay: "₹10,000", bonus: "+₹1,500", total: "₹11,500", note: "More value for a routine that sticks." }
];

function Brand({ inverse=false }: { inverse?: boolean }) {
  return <Link to="/" className={`brand ${inverse ? "brand-inverse" : ""}`}><span className="brand-mark">HN<span>®</span></span><span className="brand-name">HEALTHY NATION<small>FOOD. BUILT DIFFERENT.</small></span></Link>;
}
function PublicHeader() {
  const [open,setOpen]=useState(false);
  return <header className="public-header"><Brand/><nav className={open?"nav-open":""}><NavLink to="/" end onClick={()=>setOpen(false)}>HOME</NavLink><NavLink to="/menu" onClick={()=>setOpen(false)}>THE MENU</NavLink><NavLink to="/approach" onClick={()=>setOpen(false)}>OUR APPROACH</NavLink><NavLink to="/plans" onClick={()=>setOpen(false)}>MEMBERSHIP</NavLink><NavLink to="/visit" onClick={()=>setOpen(false)}>FIND US</NavLink><NavLink to="/login" className="mobile-only-nav" onClick={()=>setOpen(false)}>ACCOUNT / LOGIN</NavLink></nav><div className="header-actions"><Link className="header-cta" to="/menu">ORDER IN-STORE <ArrowUpRight size={15}/></Link><ProfileMenu/><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button></div></header>;
}
function Footer() {
  return <footer className="footer"><div className="footer-top"><Brand inverse/><p>Good food is not a compromise.<br/>It's the starting point.</p><Link to="/visit" className="footer-visit">COME THROUGH <ArrowUpRight size={16}/></Link></div><div className="footer-bottom"><span>© {new Date().getFullYear()} HEALTHY NATION</span><span>MADE FOR REAL LIFE.</span><a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Instagram size={15}/> INSTAGRAM</a></div></footer>;
}
function Photo({kind, label}: {kind:string;label:string}) {
  return <div className={`photo photo-${kind}`} role="img" aria-label={label}><div className="photo-stamp">HN / FUEL<br/><b>NO SHORTCUTS.</b></div></div>;
}
function DishCard({dish, index}: {dish:typeof dishes[number];index:number}) {
  return <article className="dish-card"><div className={`dish-photo dish-${dish.tone}`}><span className="dish-index">0{index+1}</span><span className="dish-category">{dish.category}</span><span className="dish-art-word">{dish.tone==="bowl"?"BOWL":dish.tone==="berry"?"OATS":dish.tone==="shake"?"SHAKE":"FRESH"}</span></div><div className="dish-info"><div><span className="eyebrow">{dish.tag}</span><h3>{dish.name}</h3><p>{dish.description}</p><span className="macro">{dish.macro}</span></div><strong>{dish.price}</strong></div></article>;
}
function Home() {
  return <><PublicHeader/><main>
    <section className="hero">
      <div className="hero-topline"><span>01 — FOOD THAT DOES MORE</span><span>BENGALURU · INDIA</span></div>
      <div className="hero-copy"><p className="eyebrow lime"><span className="eyebrow-dot"/> REAL FOOD. SERIOUS FUEL.</p><h1>GOOD FOOD.<br/><em>BUILT</em> DIFFERENT.</h1><div className="hero-bottom"><p>Nutrition-forward meals for people who move, work, train and live. Thoughtful ingredients. Proper flavour. No compromises.</p><div className="hero-actions"><Link to="/menu" className="btn btn-lime">EXPLORE THE MENU <ArrowUpRight size={17}/></Link><Link to="/approach" className="text-link">WHAT WE BELIEVE <ArrowDownRight size={16}/></Link></div></div></div>
      <div className="hero-visual"><Photo kind="hero" label="A colourful signature protein bowl with fresh ingredients"/><div className="hero-image-caption"><span>THE EVERYDAY PERFORMANCE BOWL</span><span>01 / 04</span></div><div className="hero-side-note">BUILT ON INGREDIENTS. NOT SHORTCUTS.</div></div>
      <div className="hero-ticker"><span>REAL FOOD, NO GENERIC FIXES</span><span>✳</span><span>PROTEIN WITH PURPOSE</span><span>✳</span><span>FLAVOUR FIRST, ALWAYS</span><span>✳</span></div>
    </section>
    <section className="manifesto section-pad"><div className="section-kicker">02 / THE HEALTHY NATION STANDARD <span>—</span></div><div className="manifesto-grid"><h2>Food should<br/>make you feel<br/><em>more alive.</em></h2><div className="manifesto-copy"><p className="lead">Healthy eating shouldn't feel like homework. It should taste like something you look forward to.</p><p>We bring together satisfying food, thoughtful ingredients and nutrition you can actually understand. Whether it's your first meal of the day or your post-training refuel, every choice starts with flavour.</p><Link to="/approach" className="under-link">GET TO KNOW US <ArrowUpRight size={15}/></Link></div></div><div className="pillars"><div><span>01</span><Leaf/><h3>INGREDIENTS<br/>WITH INTENTION</h3><p>Real ingredients. Clear choices. Nothing to hide behind.</p></div><div><span>02</span><Dumbbell/><h3>NUTRITION<br/>THAT MAKES SENSE</h3><p>Useful macros, honest portions and food that satisfies.</p></div><div><span>03</span><Zap/><h3>FLAVOUR<br/>COMES FIRST</h3><p>Because the best routine is one you actually enjoy.</p></div></div></section>
    <section className="menu-feature"><div className="menu-feature-head"><div><span className="eyebrow">03 / MADE FRESH, MADE FOR YOU</span><h2>THE GOOD<br/><em>STUFF.</em></h2></div><Link to="/menu" className="btn btn-outline-light">SEE FULL MENU <ArrowUpRight size={16}/></Link></div><div className="dish-grid">{dishes.slice(0,3).map((d,i)=><DishCard key={d.name} dish={d} index={i}/>)}</div><div className="menu-foot"><span>FUEL YOUR DAY, YOUR WAY.</span><span>MENU / 2026</span></div></section>
    <section className="macro-band"><div className="macro-band-copy"><span className="eyebrow">04 / MORE THAN A MEAL</span><h2>KNOW WHAT<br/>GOES <em>IN.</em></h2><p>Nutrition should be clear, not complicated. We put the information up front so you can choose what works for you.</p><Link to="/menu" className="under-link">EXPLORE NUTRITION <ArrowUpRight size={15}/></Link></div><div className="macro-stats"><div><strong>PROTEIN</strong><b>01</b><span>Built into the everyday.</span></div><div><strong>INGREDIENTS</strong><b>02</b><span>Chosen with intention.</span></div><div><strong>FLAVOUR</strong><b>03</b><span>Never an afterthought.</span></div></div></section>
    <section className="membership-tease"><div className="membership-stamp">HN<br/>MEMBER<br/>CLUB</div><div><span className="eyebrow">05 / MAKE IT A ROUTINE</span><h2>GOOD HABITS.<br/><em>BETTER VALUE.</em></h2><p>Top up your Healthy Nation wallet in-store. Get bonus credit on us. No expiry. Just more reasons to come back hungry.</p><Link to="/plans" className="btn btn-dark">DISCOVER MEMBERSHIP <ArrowUpRight size={16}/></Link></div><div className="membership-aside"><span>PREPAID WALLET</span><b>₹6,000</b><small>PAY</small><i>+</i><b>₹700</b><small>BONUS CREDIT</small><div className="total">₹6,700 <small>TO ENJOY</small></div></div></section>
    <section className="visit-strip"><div><span className="eyebrow">06 / YOUR NEW REGULAR SPOT</span><h2>SEE YOU<br/><em>AT THE CAFÉ.</em></h2></div><Link to="/visit" className="visit-arrow">FIND HEALTHY NATION <ArrowUpRight size={24}/></Link></section>
  </main><Footer/></>;
}
function PageIntro({number,kicker,title,copy}:{number:string;kicker:string;title:string;copy:string}) {
 return <section className="page-intro"><span className="eyebrow">{number} / {kicker}</span><h1>{title}</h1><p>{copy}</p></section>;
}
function MenuPage() {
 const [filter,setFilter]=useState("ALL");
 const categories=["ALL","OATS","BOWLS","SHAKES","DRINKS"];
 const visible=dishes.filter(d=>filter==="ALL"||d.category===filter);
 return <><PublicHeader/><main className="inner-page"><PageIntro number="01" kicker="THE MENU" title={"EAT WELL.\nFEEL EVERYTHING."} copy="Big flavour, thoughtful ingredients and nutrition information that helps you make the call. Explore the current favourites."/><div className="filter-row">{categories.map(c=><button className={filter===c?"filter active":"filter"} onClick={()=>setFilter(c)} key={c}>{c}</button>)}</div><div className="dish-grid menu-page-grid">{visible.map((d,i)=><DishCard key={d.name} dish={d} index={i}/>)}</div><p className="data-note">Menu items and indicative prices are starter content. Confirm final recipes, prices and nutrition with the café before publishing.</p></main><Footer/></>;
}
function ApproachPage() {
 return <><PublicHeader/><main className="inner-page"><PageIntro number="02" kicker="OUR APPROACH" title={"NO FOOD RULES.\nJUST BETTER CHOICES."} copy="We believe good nutrition should fit into real life. It should be satisfying, transparent and built around food you genuinely want to eat."/><div className="approach-layout"><Photo kind="approach" label="Fresh ingredients prepared in a café kitchen"/><div className="approach-text"><span className="eyebrow">THE WAY WE SEE IT</span><h2>NOT A DIET.<br/><em>A BETTER DEFAULT.</em></h2><p>We're here for the everyday choices: breakfast before a busy day, lunch between meetings, a shake after training or a meal shared with friends.</p><p>We put ingredients and flavour first, and make nutrition information easier to understand. No guilt. No grand promises. Just food made with purpose.</p></div></div></main><Footer/></>;
}
function PlansPage() {
 return <><PublicHeader/><main className="inner-page plans-page"><PageIntro number="03" kicker="MEMBERSHIP" title={"MORE FUEL.\nMORE VALUE."} copy="A simple prepaid wallet for your Healthy Nation routine. Purchase at the café, enjoy bonus credit and use your balance whenever you visit. No expiry."/><div className="plan-grid">{plans.map((p,i)=><article className={`plan-card ${p.featured?"featured":""}`} key={p.name}><span className="eyebrow">0{i+1} / {p.name}</span><h2>{p.pay}</h2><div className="plan-bonus">{p.bonus} BONUS</div><div className="plan-total"><span>YOUR WALLET</span><b>{p.total}</b></div><p>{p.note}</p><div className="plan-terms"><Check size={15}/> No expiry on wallet balance</div><div className="plan-terms"><Check size={15}/> Activate in-store with our team</div><Link to="/visit" className={p.featured?"btn btn-lime":"btn btn-dark"}>ASK AT THE CAFÉ <ArrowUpRight size={15}/></Link></article>)}</div><p className="data-note">Illustrative plans. Final plan values must be configured by the café administrator. Membership cannot be purchased online.</p></main><Footer/></>;
}
function VisitPage() {
 const address=import.meta.env.VITE_CAFE_ADDRESS || "Add the verified Healthy Nation café address";
 const phone=import.meta.env.VITE_CAFE_PHONE || "";
 return <><PublicHeader/><main className="inner-page visit-page"><PageIntro number="04" kicker="FIND US" title={"GOOD FOOD.\nCLOSE BY."} copy="Come in hungry. Leave feeling good. Find your nearest Healthy Nation café and say hello."/><div className="visit-layout"><div className="visit-details"><span className="eyebrow">THE CAFÉ</span><h2>YOUR TABLE<br/>IS WAITING.</h2><div className="detail"><MapPin/><div><b>FIND US</b><p>{address}</p></div></div><div className="detail"><Clock3/><div><b>OPENING HOURS</b><p>Hours to be confirmed by the café.</p></div></div>{phone&&<div className="detail"><ShoppingBag/><div><b>CALL US</b><p>{phone}</p></div></div>}</div><div className="map-placeholder"><MapPin size={34}/><b>CAFÉ LOCATION</b><span>Add verified address and Google Maps place link to enable directions.</span></div></div></main><Footer/></>;
}
export default function App() {
 return <Routes><Route path="/" element={<Home/>}/><Route path="/menu" element={<MenuPage/>}/><Route path="/approach" element={<ApproachPage/>}/><Route path="/plans" element={<PlansPage/>}/><Route path="/visit" element={<VisitPage/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/customer/*" element={<CustomerPortal/>}/><Route path="/admin/*" element={<AuthGate role="admin"/>}/><Route path="/staff/*" element={<AuthGate role="staff"/>}/><Route path="*" element={<Home/>}/></Routes>;
}
