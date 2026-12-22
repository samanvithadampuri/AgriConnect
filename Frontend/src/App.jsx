
import { useState } from 'react'

import FarmerRegister from './components/FarmerRegister'
import FarmerLogin from './components/FarmerLogin'
import BuyerRegister from './components/BuyerRegister'
import BuyerLogin from './components/BuyerLogin'
import FarmerDashboard from './components/FarmerDashboard'
import BuyerDashboard from './components/BuyerDashboard'

import './App.css'
import farmerImage from '../images/farmer.jpg'
import { useTranslation } from 'react-i18next'

function App() {
  const { t, i18n } = useTranslation()

  const [showRegister, setShowRegister] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [showBuyerRegister, setShowBuyerRegister] = useState(false)
  const [showBuyerLogin, setShowBuyerLogin] = useState(false)
  const [showFarmerDashboard, setShowFarmerDashboard] = useState(false)
  const [showBuyerDashboard, setShowBuyerDashboard] = useState(false)

  // STORE LOGGED-IN FARMER DETAILS
  const [farmer, setFarmer] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('farmer')) || null
    } catch {
      return null
    }
  })

  // LANGUAGE CHANGE
  const changeLanguage = (event) => {
    const selectedLanguage = event.target.value
    i18n.changeLanguage(selectedLanguage)
    localStorage.setItem('selectedLanguage', selectedLanguage)
  }

  // FARMER DASHBOARD
  if (showFarmerDashboard && farmer) {
    return (
      <FarmerDashboard
        farmer={farmer}
        onLogout={() => {
          sessionStorage.removeItem('farmer')
          setFarmer(null)
          setShowFarmerDashboard(false)
        }}
      />
    )
  }

  // BUYER DASHBOARD
  if (showBuyerDashboard) {
    return (
      <BuyerDashboard
        onLogout={() => setShowBuyerDashboard(false)}
      />
    )
  }

  // FARMER REGISTRATION
  if (showRegister) {
    return (
      <FarmerRegister
        onBack={() => setShowRegister(false)}
      />
    )
  }

  // FARMER LOGIN
  if (showLogin) {
    return (
      <FarmerLogin
        onBack={() => setShowLogin(false)}
        onRegister={() => {
          setShowLogin(false)
          setShowRegister(true)
        }}
        onLoginSuccess={(loggedInFarmer) => {
          sessionStorage.setItem(
            'farmer',
            JSON.stringify(loggedInFarmer)
          )

          setFarmer(loggedInFarmer)
          setShowLogin(false)
          setShowFarmerDashboard(true)
        }}
      />
    )
  }

  // BUYER REGISTRATION
  if (showBuyerRegister) {
    return (
      <BuyerRegister
        onBack={() => setShowBuyerRegister(false)}
        onLogin={() => {
          setShowBuyerRegister(false)
          setShowBuyerLogin(true)
        }}
      />
    )
  }

  // BUYER LOGIN
  if (showBuyerLogin) {
    return (
      <BuyerLogin
        onBack={() => setShowBuyerLogin(false)}
        onRegister={() => {
          setShowBuyerLogin(false)
          setShowBuyerRegister(true)
        }}
        onLogin={() => {
          setShowBuyerLogin(false)
          setShowBuyerDashboard(true)
        }}
      />
    )
  }

  return (
    <div className="app">

      <header className="navbar">

        <h1>🌱 {t('brand')}</h1>

        <nav>
          <a href="#home">{t('home')}</a>
          <a href="#about">{t('about')}</a>
          <a href="#products">{t('products')}</a>
          <a href="#contact">{t('contact')}</a>

          <select
            value={i18n.language}
            onChange={changeLanguage}
            aria-label="Select language"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>

          <button
            className="register-nav-btn"
            onClick={() => setShowLogin(true)}
          >
            Farmer Login
          </button>

          <button
            className="register-nav-btn"
            onClick={() => setShowRegister(true)}
          >
            Farmer Register
          </button>

          <button
            className="register-nav-btn"
            onClick={() => setShowBuyerLogin(true)}
          >
            Buyer Login
          </button>

          <button
            className="register-nav-btn"
            onClick={() => setShowBuyerRegister(true)}
          >
            Buyer Register
          </button>

        </nav>
      </header>

      {/* HOME SECTION */}
      <main className="hero" id="home">

        <div className="hero-content">
          <h2>{t('heroTitle')}</h2>
          <p>{t('heroDescription')}</p>

          <a href="#products">
            <button>{t('exploreProducts')}</button>
          </a>
        </div>

        <div className="hero-image">
          <img
            src={farmerImage}
            alt="Indian farmer with fresh produce"
          />
        </div>

      </main>

      {/* ABOUT US */}
      <section className="about" id="about">

        <h2>{t('aboutTitle')}</h2>
        <p>{t('aboutDescription')}</p>

        <div className="about-cards">

          <div className="about-card">
            <h3>🌾 {t('forFarmers')}</h3>
            <p>{t('farmerDescription')}</p>
          </div>

          <div className="about-card">
            <h3>🛒 {t('forCustomers')}</h3>
            <p>{t('customerDescription')}</p>
          </div>

        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products" id="products">

        <h2>{t('productsTitle')}</h2>

        <p className="products-description">
          {t('productsDescription')}
        </p>

        <div className="product-container">

          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400"
              alt="Fresh tomatoes"
            />
            <h3>{t('tomatoes')}</h3>
            <p>{t('vegetables')}</p>
            <h4>₹30 / kg</h4>
            <button>{t('viewProduct')}</button>
          </div>

          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400"
              alt="Fresh potatoes"
            />
            <h3>{t('potatoes')}</h3>
            <p>{t('vegetables')}</p>
            <h4>₹25 / kg</h4>
            <button>{t('viewProduct')}</button>
          </div>

          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1553279768-865429fa0078?w=400"
              alt="Fresh mangoes"
            />
            <h3>{t('mangoes')}</h3>
            <p>{t('fruits')}</p>
            <h4>₹60 / kg</h4>
            <button>{t('viewProduct')}</button>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact">
        <p>
          © 2026 {t('brand')}. {t('footer')}
        </p>
      </footer>

    </div>
  )
}

export default App
