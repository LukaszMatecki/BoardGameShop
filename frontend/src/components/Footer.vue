<script setup></script>

<template>
  <footer class="site-footer">
    <div class="footer-top">
      <div class="footer-container">
        <div class="footer-grid">
          <div class="footer-col brand-col">
            <router-link to="/" class="logo">Planszowo</router-link>
            <p class="footer-intro">Planszówki na wspólny czas.</p>
            <div class="contact-info">
              <p class="contact-heading">Kontakt</p>
              <p>Stefana Banacha 22, Łódź, Polska</p>
              <p>+48 591 182 321</p>
              <p>shop@planszarnia.pl</p>
            </div>
          </div>

          <div class="footer-col">
            <h3>Obsługa sklepu</h3>
            <ul>
              <li><router-link to="/profile">Moje konto</router-link></li>
              <li><router-link to="/products">Promocje</router-link></li>
              <li><router-link to="/contact">Zwroty i kontakt</router-link></li>
              <li><router-link to="/cart">Koszyk</router-link></li>
            </ul>
          </div>

          <div class="footer-col">
            <h3>Sklep</h3>
            <ul>
              <li><router-link to="/products">Katalog gier</router-link></li>
              <li><router-link to="/wishlist">Ulubione</router-link></li>
              <li><router-link to="/contact">Kontakt</router-link></li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-container bottom-content">
        <p>© Planszowo, wszelkie prawa zastrzeżone</p>
        <div class="social-links" aria-label="Media społecznościowe">
          <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f" aria-hidden="true"></i></a>
          <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram" aria-hidden="true"></i></a>
          <a href="#" aria-label="X"><i class="fa-brands fa-twitter" aria-hidden="true"></i></a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  width: 100%;
  color: var(--store-text-muted);
  background: var(--store-mint-soft);
  border-top: 1px solid var(--store-border);
}

.footer-container {
  width: min(100% - 3rem, 1320px);
  margin: 0 auto;
}

.footer-top {
  padding: clamp(2.8rem, 6vw, 4rem) 0;
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) repeat(2, minmax(0, 1fr));
  gap: clamp(2rem, 6vw, 5rem);
}

.footer-col {
  min-width: 0;
}

.brand-col .logo {
  display: inline-block;
  margin-bottom: 0.55rem;
  color: var(--store-forest);
  font-family: "Rubik", sans-serif;
  font-size: 1.65rem;
  font-weight: 700;
  text-decoration: none;
}

.footer-intro {
  margin: 0 0 1.3rem;
  color: var(--store-text-muted);
}

.contact-info p {
  margin: 0 0 0.45rem;
  line-height: 1.5;
}

.contact-info .contact-heading {
  margin-bottom: 0.7rem;
  color: var(--store-forest);
  font-weight: 800;
}

.footer-col h3 {
  margin: 0 0 1rem;
  color: var(--store-forest);
  font-size: 1rem;
  font-weight: 700;
}

.footer-col ul {
  display: grid;
  gap: 0.7rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer-col ul a {
  color: var(--store-text-muted);
  text-decoration: none;
}

.footer-col ul a:hover {
  color: var(--store-primary);
}

.footer-bottom {
  padding: 1rem 0;
  color: #e4eee7;
  background: var(--store-forest);
}

.bottom-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.bottom-content p {
  margin: 0;
  font-size: 0.9rem;
}

.social-links {
  display: flex;
  gap: 0.55rem;
}

.social-links a {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  color: #ffffff;
  background: var(--store-primary);
  border-radius: 50%;
  text-decoration: none;
}

.social-links a:hover {
  background: var(--store-accent);
}

@media (max-width: 840px) {
  .footer-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2rem;
  }

  .brand-col {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .footer-container {
    width: min(100% - 2rem, 1320px);
  }

  .footer-grid {
    grid-template-columns: 1fr;
  }

  .brand-col {
    grid-column: auto;
  }

  .bottom-content {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
