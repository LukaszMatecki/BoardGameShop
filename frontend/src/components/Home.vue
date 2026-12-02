<script setup>
import { computed, onMounted, ref } from "vue"
import api from "@/services/axios.js"
import { language } from "@/i18n.js"

const products = ref([])
const isLoading = ref(true)
const fetchError = ref("")

const featuredProducts = computed(() =>
  products.value
    .filter((product) => !product.czyUkryty)
    .slice(0, 4),
)

const formatPrice = (value) =>
  new Intl.NumberFormat(language.value === "pl" ? "pl-PL" : "en-GB", {
    style: "currency",
    currency: "PLN",
  }).format(Number(value) || 0)

const discountedPrice = (product) => {
  const discount = Math.min(100, Math.max(0, Number(product.promocjaWProc) || 0))
  return (Number(product.cena) || 0) * (1 - discount / 100)
}

const productLink = (product) => "/products/" + product.idProduktu

const loadProducts = async () => {
  isLoading.value = true
  fetchError.value = ""
  try {
    const response = await api.get("products")
    products.value = Array.isArray(response.data) ? response.data : []
  } catch {
    fetchError.value = language.value === "pl"
      ? "Nie udało się załadować gier. Spróbuj ponownie."
      : "Games could not be loaded. Please try again."
  } finally {
    isLoading.value = false
  }
}

onMounted(loadProducts)
</script>

<template>
  <main class="home-page">
    <section class="home-hero">
      <div class="home-hero-content">
        <p class="eyebrow">{{ language === "pl" ? "Planszowo • sklep z planszówkami" : "Planszowo • board game shop" }}</p>
        <h1>{{ language === "pl" ? "Zbierz ekipę. Resztą zajmie się dobra gra." : "Bring everyone together. Let a great game do the rest." }}</h1>
        <p class="home-hero-description">
          {{ language === "pl"
            ? "Odkrywaj planszówki na rodzinne wieczory, spotkania ze znajomymi i małe wielkie przygody."
            : "Find board games for family nights, friends, and little adventures around the table." }}
        </p>
        <div class="home-hero-actions">
          <router-link to="/products" class="primary-button">
            {{ language === "pl" ? "Odkryj gry" : "Explore games" }}
            <span aria-hidden="true">›</span>
          </router-link>
          <router-link to="/contact" class="text-link">
            {{ language === "pl" ? "Poznaj nasz sklep" : "Get to know our shop" }}
          </router-link>
        </div>
        <div class="home-hero-note">
          <span class="note-icon" aria-hidden="true">✦</span>
          <span>{{ language === "pl" ? "Wybierz tytuł na następny wspólny wieczór" : "Choose a title for your next game night" }}</span>
        </div>
      </div>

      <div class="home-hero-art" aria-label="Wybrane gry planszowe">
        <div class="art-orbit orbit-one"></div>
        <div class="art-orbit orbit-two"></div>
        <div class="game-stack">
          <div class="game-card game-card-back">
            <img v-if="featuredProducts[1]?.zdjecie" :src="featuredProducts[1].zdjecie" :alt="featuredProducts[1].nazwaProduktu" />
            <span v-else class="game-placeholder" aria-hidden="true">♟</span>
          </div>
          <div class="game-card game-card-front">
            <img v-if="featuredProducts[0]?.zdjecie" :src="featuredProducts[0].zdjecie" :alt="featuredProducts[0].nazwaProduktu" />
            <span v-else class="game-placeholder" aria-hidden="true">✦</span>
          </div>
        </div>
        <div class="floating-die" aria-hidden="true">●<br />● ●</div>
      </div>
    </section>

    <section class="featured-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">{{ language === "pl" ? "Dobre wybory na początek" : "A good place to start" }}</p>
          <h2>{{ language === "pl" ? "Gry, które warto poznać" : "Games worth discovering" }}</h2>
        </div>
        <router-link to="/products" class="catalog-link">
          {{ language === "pl" ? "Zobacz wszystkie" : "Browse all games" }} <span aria-hidden="true">›</span>
        </router-link>
      </div>

      <div v-if="isLoading" class="product-grid" aria-label="Ładowanie gier">
        <div v-for="item in 4" :key="item" class="product-skeleton">
          <div class="skeleton-image"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line short"></div>
        </div>
      </div>

      <div v-else-if="fetchError" class="load-error" role="alert">
        <p>{{ fetchError }}</p>
        <button type="button" class="retry-button" @click="loadProducts">
          {{ language === "pl" ? "Spróbuj ponownie" : "Try again" }}
        </button>
      </div>

      <div v-else-if="featuredProducts.length" class="product-grid">
        <article v-for="product in featuredProducts" :key="product.idProduktu" class="product-card">
          <router-link :to="productLink(product)" class="product-image">
            <img v-if="product.zdjecie" :src="product.zdjecie" :alt="product.nazwaProduktu" loading="lazy" />
            <span v-else class="game-placeholder" aria-hidden="true">✦</span>
            <span v-if="Number(product.promocjaWProc) > 0" class="discount-badge">
              -{{ Math.round(Number(product.promocjaWProc)) }}%
            </span>
          </router-link>
          <div class="product-copy">
            <p class="product-author">{{ [product.autorImie, product.autorNazwisko].filter(Boolean).join(" ") }}</p>
            <router-link :to="productLink(product)" class="product-name">{{ product.nazwaProduktu }}</router-link>
            <div class="product-prices">
              <span v-if="Number(product.promocjaWProc) > 0" class="old-price">{{ formatPrice(product.cena) }}</span>
              <strong>{{ formatPrice(discountedPrice(product)) }}</strong>
            </div>
          </div>
        </article>
      </div>

      <p v-else class="empty-state">
        {{ language === "pl" ? "Wkrótce pojawią się tu polecane gry." : "Featured games will appear here soon." }}
      </p>
    </section>

    <section class="closing-banner">
      <div>
        <p class="eyebrow">{{ language === "pl" ? "Nie trzeba wielkiego planu" : "No big plan needed" }}</p>
        <h2>{{ language === "pl" ? "Wystarczy dobry pretekst, żeby zagrać." : "A good reason to play is all you need." }}</h2>
      </div>
      <router-link to="/products" class="banner-button">
        {{ language === "pl" ? "Znajdź swoją grę" : "Find your game" }} <span aria-hidden="true">›</span>
      </router-link>
    </section>
  </main>
</template>

<style scoped>
.home-page {
  width: min(100% - 3rem, 1320px);
  margin: 0 auto;
}
.home-hero {
  position: relative;
  display: grid;
  min-height: 490px;
  grid-template-columns: minmax(0, 1fr) minmax(320px, .9fr);
  align-items: center;
  gap: clamp(2rem, 6vw, 6rem);
  margin: 1.5rem 0 5rem;
  padding: clamp(2rem, 6vw, 5rem);
  overflow: hidden;
  border-radius: 2rem;
  background: linear-gradient(120deg, #f1f8f2 0%, #e5f2e9 58%, #d8ecdf 100%);
}
.home-hero-content { position: relative; z-index: 1; display: flex; max-width: 610px; flex-direction: column; align-items: flex-start; gap: 0; text-align: left; }
.eyebrow {
  margin: 0 0 .9rem;
  color: var(--store-primary);
  font-size: .76rem;
  font-weight: 800;
  letter-spacing: .12em;
  text-transform: uppercase;
}
.home-hero h1 {
  max-width: 650px;
  margin: 0;
  color: var(--store-forest);
  font-size: clamp(2.5rem, 5vw, 4.65rem);
  letter-spacing: -.055em;
  line-height: 1.02;
}
.home-hero-description { max-width: 510px; margin: 1.35rem 0 0; color: var(--store-text-muted); font-size: 1.08rem; line-height: 1.75; }
.home-hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1.15rem; margin-top: 1.7rem; }
.primary-button, .banner-button {
  display: inline-flex;
  min-height: 3.15rem;
  align-items: center;
  justify-content: center;
  gap: .8rem;
  padding: .8rem 1.25rem;
  border: 0;
  border-radius: 999px;
  color: white;
  background: var(--store-primary);
  font-weight: 800;
  text-decoration: none;
  transition: background .2s ease, transform .2s ease;
}
.primary-button:hover, .banner-button:hover { transform: translateY(-2px); background: var(--store-primary-hover); }
.primary-button span, .banner-button span, .catalog-link span { display: inline-block; font-size: 1.55rem; line-height: .7; transition: transform .2s ease; }
.primary-button:hover span, .banner-button:hover span, .catalog-link:hover span { transform: translateX(3px); }
.text-link, .catalog-link { color: var(--store-forest); font-weight: 800; text-decoration: none; }
.text-link:hover, .catalog-link:hover { color: var(--store-primary); }
.home-hero-note { display: flex; align-items: center; gap: .6rem; margin-top: 2.2rem; color: var(--store-text-muted); font-size: .88rem; }
.note-icon { color: #b27928; font-size: 1.1rem; }
.home-hero-art { position: relative; display: grid; min-height: 350px; place-items: center; }
.art-orbit { position: absolute; aspect-ratio: 1; border: 1px solid rgba(20,103,79,.14); border-radius: 50%; }
.orbit-one { width: min(100%, 370px); }
.orbit-two { width: min(83%, 305px); }
.game-stack { position: relative; width: min(70%, 260px); aspect-ratio: .74; transform: rotate(-5deg); }
.game-card { position: absolute; width: 76%; height: 83%; padding: .16rem; overflow: hidden; border-radius: 1.2rem; background: white; box-shadow: 0 20px 50px rgba(23,60,48,.15); transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease; will-change: transform; }
.game-card img { width: 100%; height: 100%; border-radius: .8rem; object-fit: cover; }
.game-card-back { top: 5%; right: -14%; transform: rotate(12deg); opacity: .8; }
.game-card-front { top: 12%; left: 0; transform: rotate(-3deg); }
.home-hero-art:hover .game-card-front { transform: rotate(-1deg) translate3d(-6px,-8px,0) scale(1.035); box-shadow: 0 26px 56px rgba(23,60,48,.2); }
.home-hero-art:hover .game-card-back { transform: rotate(16deg) translate3d(9px,3px,0); }
.game-placeholder { display: grid; width: 100%; height: 100%; place-items: center; color: #4a8d69; background: linear-gradient(145deg,#e7f3eb,#cde6d5); font-size: 4rem; }


.floating-die { position: absolute; right: 6%; bottom: 8%; display: grid; width: 54px; height: 54px; place-content: center; border-radius: 14px; color: var(--store-primary); background: white; box-shadow: 0 12px 30px rgba(23,60,48,.12); font-size: .9rem; line-height: .8; transform: rotate(12deg); transition: transform .3s ease, box-shadow .3s ease; }
.home-hero-art:hover .floating-die { transform: rotate(4deg) translateY(-5px); box-shadow: 0 18px 34px rgba(23,60,48,.18); }
.featured-section { margin: 0 0 5rem; }
.section-heading { display: flex; align-items: end; justify-content: space-between; gap: 1.5rem; margin-bottom: 1.7rem; }
.section-heading .eyebrow { margin-bottom: .6rem; }
.section-heading h2, .closing-banner h2 { margin: 0; color: var(--store-forest); font-size: clamp(1.7rem, 3vw, 2.5rem); letter-spacing: -.035em; }
.catalog-link { flex: 0 0 auto; padding-bottom: .35rem; }
.product-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.15rem; }
.product-card { min-width: 0; overflow: hidden; border-radius: 1.2rem; background: var(--store-surface); transition: transform .2s ease, box-shadow .2s ease; }
.product-card:hover, .product-card:focus-within { transform: translateY(-5px); box-shadow: 0 18px 38px rgba(23,60,48,.13); }
.product-image { position: relative; display: block; height: 290px; overflow: hidden; border-radius: 1.2rem; background: linear-gradient(145deg,#f3f7f2,#eaf2eb); }
.product-image img { width: 100%; height: 100%; padding: .8rem; object-fit: contain; transition: transform .35s ease; }
.product-card:hover .product-image img, .product-card:focus-within .product-image img { transform: scale(1.045); }
.discount-badge { position: absolute; top: .8rem; left: .8rem; padding: .35rem .65rem; border-radius: 999px; color: #fff; background: var(--store-primary); font-size: .75rem; font-weight: 800; }
.product-copy { padding: .95rem .2rem .35rem; }
.product-author { margin: 0 0 .25rem; color: var(--store-text-muted); font-size: .78rem; }
.product-name { display: block; min-height: 2.7em; color: var(--store-forest); font-weight: 800; line-height: 1.35; text-decoration: none; }
.product-name:hover { color: var(--store-primary); }
.product-prices { display: flex; align-items: baseline; gap: .55rem; margin-top: .55rem; }
.product-prices strong { color: var(--store-forest); font-size: 1.05rem; }
.old-price { color: #829287; font-size: .83rem; text-decoration: line-through; }
.product-skeleton { padding: .2rem; }
.skeleton-image { height: 290px; border-radius: 1.2rem; background: linear-gradient(100deg,#eff4ef 20%,#e0ebe2 38%,#eff4ef 56%); background-size: 200% 100%; animation: shimmer 1.15s ease infinite; }
.skeleton-line { width: 75%; height: 12px; margin: 1rem .2rem .55rem; border-radius: 20px; background: #e4ede5; }
.skeleton-line.short { width: 42%; margin-top: 0; }
@keyframes shimmer { to { background-position: -200% 0; } }
.load-error, .empty-state { padding: 2rem; border-radius: 1rem; color: var(--store-text-muted); background: var(--store-mint-soft); text-align: center; }
.retry-button { padding: .55rem .95rem; border: 0; border-radius: 999px; color: white; background: var(--store-primary); font-weight: 800; }
.closing-banner { display: flex; align-items: center; justify-content: space-between; gap: 2rem; margin-bottom: 5rem; padding: clamp(1.8rem,4vw,3rem); border-radius: 1.6rem; background: var(--store-mint-soft); }
.closing-banner .eyebrow { margin-bottom: .6rem; }
.closing-banner h2 { max-width: 650px; font-size: clamp(1.55rem,2.8vw,2.25rem); }
@media (max-width: 900px) { .home-hero { grid-template-columns: minmax(0,1.1fr) minmax(260px,.8fr); gap: 1rem; padding: 2.5rem; } .product-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } .product-image { height: 260px; } .skeleton-image { height: 260px; } }
@media (max-width: 640px) { .home-page { width: min(100% - 1.5rem,1320px); } .home-hero { grid-template-columns: 1fr; margin-top: .75rem; margin-bottom: 3.5rem; padding: 2rem 1.4rem 1rem; } .home-hero h1 { font-size: clamp(2.4rem,12vw,3.8rem); } .home-hero-art { min-height: 300px; }  .section-heading { align-items: start; flex-direction: column; } .catalog-link { padding: 0; } .product-grid { gap: .75rem; } .product-image { height: clamp(190px,54vw,260px); } .closing-banner { align-items: start; flex-direction: column; margin-bottom: 3.5rem; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; scroll-behavior: auto !important; transition-duration: .01ms !important; } }
</style>