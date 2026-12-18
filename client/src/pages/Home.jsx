
import { Link } from 'react-router-dom'
import {
  Heart,
  ShoppingBag,
  ArrowRight,
  Leaf,
  Utensils,
} from 'lucide-react'

function Home() {
  return (
    <div className="home-page">

      <section className="hero-section">
        <div className="hero-content">
          <span className="eyebrow">
            <Leaf size={16} />
            A better way to share food
          </span>

          <h1>
            Good Food Deserves
            <span> A Second Chance.</span>
          </h1>

          <p>
            Connect surplus food with people who need it.
            Donate meals for free, help communities access
            food, or discover quality food at discounted prices.
          </p>

          
<div className="hero-buttons">
  <Link to="/donate" className="primary-btn">
    <Heart size={18} />
    Donate Food
    <ArrowRight size={17} />
  </Link>

  <Link to="/ngo-dashboard" className="secondary-btn">
    <Utensils size={18} />
    Find Donations
  </Link>

  <Link to="/buy" className="secondary-btn">
    <ShoppingBag size={18} />
    Explore Surplus
  </Link>
</div>

        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1547592180-85f173990554?w=900"
            alt="Fresh and nutritious food"
          />
        </div>
      </section>

      <section className="mission-section">
        <h2>One Platform. Three Ways to Make a Difference.</h2>

        <div className="mission-cards">

          <div className="mission-card">
            <Heart size={30} />
            <h3>Donate Food</h3>
            <p>
              Share safe surplus food with NGOs and
              communities through free donations.
            </p>
            <Link to="/donate">Start donating →</Link>
          </div>

          <div className="mission-card">
            <Utensils size={30} />
            <h3>Find Food Donations</h3>
            <p>
              NGOs can discover and reserve free food
              donations to support the communities they serve.
            </p>
            <Link to="/ngo-dashboard">Find donations →</Link>
          </div>

          <div className="mission-card">
            <ShoppingBag size={30} />
            <h3>Buy Surplus</h3>
            <p>
              Discover quality surplus food at affordable,
              discounted prices.
            </p>
            <Link to="/buy">Explore deals →</Link>
          </div>

        </div>
      </section>

    </div>
  )
}

export default Home
