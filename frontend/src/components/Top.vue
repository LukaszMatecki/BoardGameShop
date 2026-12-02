<script setup>
import { ref, watch, computed, onMounted } from "vue"
import { useRouter, useRoute } from "vue-router"
import api from "@/services/axios.js"
import { getCart, cartCount } from "@/components/Cart/cartLogic.js"
import { language, setLanguage } from "@/i18n.js"

const searchQuery = ref("")
const searchProducts = ref([])
const searchProductsLoaded = ref(false)
const showSuggestions = ref(false)
const menuOpen = ref(false)
const router = useRouter()
const route = useRoute()

const isLoggedIn = computed(() => Boolean(localStorage.getItem("token")))
const suggestionsOpen = computed(
  () => showSuggestions.value && searchQuery.value.trim().length >= 2,
)
const currencyFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
})

const suggestions = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase("pl-PL")
  if (query.length < 2) return []

  return searchProducts.value
    .filter((product) => {
      const name = (product.nazwaProduktu || "").toLocaleLowerCase("pl-PL")
      const designer = [product.autorImie, product.autorNazwisko]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("pl-PL")
      return name.includes(query) || designer.includes(query)
    })
    .slice(0, 5)
    .map((product) => {
      const price = Number(product.cena)
      const discount = Math.min(100, Math.max(0, Number(product.promocjaWProc) || 0))
      const currentPrice = Number.isFinite(price)
        ? currencyFormatter.format(price * (1 - discount / 100))
        : ""

      return {
        id: product.idProduktu,
        name: product.nazwaProduktu,
        designer: [product.autorImie, product.autorNazwisko]
          .filter(Boolean)
          .join(" "),
        image: product.zdjecie,
        price: currentPrice,
      }
    })
})

watch(
  () => route.query.search,
  (newSearch) => {
    searchQuery.value = newSearch || ""
  },
  { immediate: true },
)

const loadSearchProducts = async () => {
  try {
    const response = await api.get("products")
    searchProducts.value = Array.isArray(response.data)
      ? response.data.filter((product) => !product.czyUkryty)
      : []
  } catch {
    searchProducts.value = []
  } finally {
    searchProductsLoaded.value = true
  }
}

const handleLiveSearch = () => {
  showSuggestions.value = true
  if (route.path === "/products") {
    const query = searchQuery.value.trim()
    router.replace({ query: { ...route.query, search: query || undefined } })
  }
}

const submitSearch = () => {
  const query = searchQuery.value.trim()
  showSuggestions.value = false
  menuOpen.value = false

  if (route.path === "/products") {
    router.replace({
      query: { ...route.query, search: query || undefined },
    })
    return
  }

  router.push({
    path: "/products",
    query: query ? { search: query } : {},
  })
}

const handleSearchFocusOut = (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) {
    showSuggestions.value = false
  }
}

const closeSuggestions = () => {
  showSuggestions.value = false
}

const closeMenu = () => {
  menuOpen.value = false
  closeSuggestions()
}

onMounted(() => {
  getCart()
  loadSearchProducts()
})
</script>

<template>
  <header class="site-header">
    <nav class="navbar site-navbar" aria-label="Nawigacja główna">
      <router-link to="/" class="brand" aria-label="Planszowo, strona główna">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none">
            <rect x="5" y="5" width="30" height="30" rx="9" stroke="currentColor" stroke-width="2.5" />
            <circle cx="14" cy="14" r="2.2" fill="currentColor" />
            <circle cx="26" cy="14" r="2.2" fill="currentColor" />
            <circle cx="20" cy="20" r="2.2" fill="currentColor" />
            <circle cx="14" cy="26" r="2.2" fill="currentColor" />
            <circle cx="26" cy="26" r="2.2" fill="currentColor" />
          </svg>
        </span>
        <span class="brand-copy">
          <strong>Planszowo</strong>
          <small>{{ language === "pl" ? "Twój sklep z planszówkami" : "Board game shop" }}</small>
        </span>
      </router-link>

      <button
        class="mobile-menu-toggle btn btn-ghost btn-circle"
        type="button"
        :aria-label="menuOpen ? 'Zamknij menu' : 'Otwórz menu'"
        :aria-expanded="menuOpen"
        aria-controls="primary-navigation"
        @click="menuOpen = !menuOpen"
      >
        <svg v-if="!menuOpen" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </button>

      <div id="primary-navigation" class="nav-center" :class="{ 'nav-center--open': menuOpen }">
        <div class="nav-links">
          <router-link to="/" @click="closeMenu">Start</router-link>
          <router-link to="/products" @click="closeMenu">Gry planszowe</router-link>
          <router-link to="/contact" @click="closeMenu">Kontakt</router-link>
        </div>

        <form
          class="search-box"
          role="search"
          @submit.prevent="submitSearch"
          @focusout="handleSearchFocusOut"
        >
          <label class="visually-hidden" for="store-search">Szukaj gry</label>
          <input
            id="store-search"
            v-model="searchQuery"
            class="input input-bordered search-input"
            type="search"
            autocomplete="off"
            aria-controls="search-suggestions"
            :aria-expanded="suggestionsOpen"
            placeholder="Szukaj gry lub projektanta"
            @focus="showSuggestions = true"
            @input="handleLiveSearch"
            @keydown.esc="closeSuggestions"
          />
          <button class="btn btn-ghost btn-circle search-submit" type="submit" aria-label="Szukaj">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.3" stroke="currentColor" stroke-width="1.8" />
              <path d="m15.5 15.5 4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
          </button>

          <div
            v-if="suggestionsOpen"
            id="search-suggestions"
            class="search-suggestions"
            aria-label="Podpowiedzi wyszukiwania"
          >
            <p class="suggestions-title">Podpowiedzi</p>
            <ul v-if="suggestions.length" class="suggestion-list">
              <li v-for="product in suggestions" :key="product.id">
                <router-link
                  :to="'/products/' + product.id"
                  class="suggestion-item"
                  @click="closeMenu"
                >
                  <img v-if="product.image" :src="product.image" alt="" class="suggestion-cover" />
                  <span v-else class="suggestion-cover suggestion-cover--empty" aria-hidden="true">
                    <svg viewBox="0 0 40 40" fill="none">
                      <rect x="5" y="5" width="30" height="30" rx="8" stroke="currentColor" stroke-width="2" />
                      <circle cx="14" cy="14" r="2" fill="currentColor" />
                      <circle cx="26" cy="14" r="2" fill="currentColor" />
                      <circle cx="20" cy="20" r="2" fill="currentColor" />
                      <circle cx="14" cy="26" r="2" fill="currentColor" />
                      <circle cx="26" cy="26" r="2" fill="currentColor" />
                    </svg>
                  </span>
                  <span class="suggestion-copy">
                    <strong>{{ product.name }}</strong>
                    <small v-if="product.designer">{{ product.designer }}</small>
                  </span>
                  <span class="suggestion-price">{{ product.price }}</span>
                </router-link>
              </li>
            </ul>
            <div v-else-if="searchProductsLoaded" class="search-empty" role="status">
              <span>Brak pasujących gier.</span>
              <router-link
                :to="{ path: '/products', query: { search: searchQuery.trim() } }"
                @click="closeMenu"
              >
                Pokaż wyniki w katalogu
              </router-link>
            </div>
            <p v-else class="search-empty" role="status">Wczytuję podpowiedzi…</p>
          </div>
        </form>
      </div>

      <div class="header-actions">
        <router-link
          :to="isLoggedIn ? '/profile' : '/login'"
          class="action-item"
          aria-label="Profil"
          title="Profil"
          @click="closeMenu"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8" r="3.4" stroke="currentColor" stroke-width="1.7" />
            <path d="M5.5 20a6.5 6.5 0 0 1 13 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
          <span class="action-label">Profil</span>
        </router-link>
        <router-link
          to="/wishlist"
          class="action-item"
          aria-label="Ulubione"
          title="Ulubione"
          @click="closeMenu"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20.5 8.8c0 5-8.5 10.4-8.5 10.4S3.5 13.8 3.5 8.8a4.1 4.1 0 0 1 7.4-2.4L12 7.8l1.1-1.4a4.1 4.1 0 0 1 7.4 2.4Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span class="action-label">Ulubione</span>
        </router-link>
        <router-link
          to="/cart"
          class="action-item cart-action"
          aria-label="Koszyk"
          title="Koszyk"
          @click="closeMenu"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3.5 4.5h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.5l1.2-6.2H7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="10" cy="19.2" r="1.2" fill="currentColor" />
            <circle cx="17" cy="19.2" r="1.2" fill="currentColor" />
          </svg>
          <span class="action-label">Koszyk</span>
          <span v-if="cartCount > 0" class="cart-count">{{ cartCount }}</span>
        </router-link>
        <div class="language-switch" :class="{ 'language-switch--en': language === 'en' }" role="group" aria-label="Language">
          <button type="button" :class="{ active: language === 'pl' }" :aria-pressed="language === 'pl'" @click="setLanguage('pl')">PL</button>
          <button type="button" :class="{ active: language === 'en' }" :aria-pressed="language === 'en'" @click="setLanguage('en')">ENG</button>
        </div>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: var(--store-z-sticky);
  background: var(--store-surface);
  border-bottom: 1px solid var(--store-border);
}

.site-navbar {
  width: min(100% - 3rem, 1320px);
  min-height: 84px;
  display: flex;
  align-items: center;
  gap: clamp(1rem, 2.2vw, 2rem);
  margin: 0 auto;
  padding: 0.75rem 0;
  background: var(--store-surface);
}

.brand {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.65rem;
  color: var(--store-forest);
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 2.8rem;
  height: 2.8rem;
  place-items: center;
  border-radius: 0.95rem;
  color: var(--store-primary);
  background: var(--store-mint);
}

.brand-mark svg {
  width: 2rem;
  height: 2rem;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.brand-copy strong {
  font-family: "Rubik", sans-serif;
  font-size: 1.28rem;
  font-weight: 700;
}

.brand-copy small {
  margin-top: 0.25rem;
  color: var(--store-text-muted);
  font-size: 0.75rem;
}

.nav-center {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
  gap: clamp(0.8rem, 1.8vw, 1.6rem);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: clamp(0.7rem, 1.3vw, 1.2rem);
}

.nav-links a {
  padding: 0.55rem 0.15rem;
  color: var(--store-text-muted);
  font-size: 0.91rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}

.nav-links a:hover,
.nav-links a.router-link-exact-active {
  color: var(--store-primary);
}

.search-box {
  position: relative;
  display: flex;
  width: min(21rem, 25vw);
  align-items: center;
}

.search-input.input {
  width: 100%;
  min-height: 2.75rem;
  padding-right: 3rem;
  color: var(--store-forest);
  background: var(--store-mint-soft);
  border-color: transparent;
  border-radius: 999px;
  box-shadow: none;
}

.search-input.input:focus {
  border-color: var(--store-primary);
  outline-color: var(--store-primary);
  background: #ffffff;
}

.search-submit.btn {
  position: absolute;
  right: 0.12rem;
  width: 2.75rem;
  height: 2.75rem;
  min-height: 2.75rem;
  color: var(--store-primary);
  border-radius: 999px;
}

.search-submit svg,
.action-item svg,
.mobile-menu-toggle svg {
  width: 1.25rem;
  height: 1.25rem;
  flex: 0 0 auto;
}

.search-suggestions {
  position: absolute;
  z-index: var(--store-z-dropdown);
  top: calc(100% + 0.45rem);
  left: 0;
  width: 100%;
  max-height: min(23rem, 70vh);
  overflow-y: auto;
  padding: 0.55rem;
  background: var(--store-surface);
  border: 1px solid var(--store-border);
  border-radius: 1rem;
  box-shadow: 0 16px 42px rgba(23, 60, 48, 0.16);
}

.suggestions-title {
  margin: 0;
  padding: 0.4rem 0.55rem 0.5rem;
  color: var(--store-text-muted);
  font-size: 0.76rem;
  font-weight: 800;
}

.suggestion-list {
  display: grid;
  gap: 0.2rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.suggestion-item {
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.7rem;
  min-height: 3.5rem;
  padding: 0.4rem 0.5rem;
  color: var(--store-forest);
  border-radius: 0.7rem;
  text-decoration: none;
}

.suggestion-item:hover,
.suggestion-item:focus-visible {
  background: var(--store-mint-soft);
}

.suggestion-cover {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  object-fit: contain;
  place-items: center;
  color: var(--store-primary);
  background: var(--store-mint);
  border-radius: 0.55rem;
}

.suggestion-cover--empty svg {
  width: 1.9rem;
  height: 1.9rem;
}

.suggestion-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.1rem;
}

.suggestion-copy strong {
  overflow: hidden;
  color: var(--store-forest);
  font-size: 0.82rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.suggestion-copy small {
  overflow: hidden;
  color: var(--store-text-muted);
  font-size: 0.74rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.suggestion-price {
  color: var(--store-primary);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  font-weight: 800;
}

.search-empty {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.75rem 0.55rem;
  color: var(--store-text-muted);
  font-size: 0.83rem;
}

.search-empty a {
  color: var(--store-primary);
  font-weight: 800;
  text-decoration: none;
}

.search-empty a:hover {
  text-decoration: underline;
}

.header-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.15rem;
  margin-left: auto;
}

.action-item {
  position: relative;
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0 0.45rem;
  color: var(--store-forest);
  border-radius: 999px;
  text-decoration: none;
  white-space: nowrap;
}

.action-item:hover {
  color: var(--store-primary);
  background: var(--store-mint);
}

.action-label {
  font-size: 0.8rem;
  font-weight: 800;
}

.cart-count {
  position: absolute;
  top: 0.05rem;
  left: 1.35rem;
  display: grid;
  min-width: 1.1rem;
  height: 1.1rem;
  padding: 0 0.25rem;
  place-items: center;
  color: #ffffff;
  background: var(--store-accent);
  border: 2px solid var(--store-surface);
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 800;
  line-height: 1;
}

.mobile-menu-toggle.btn {
  display: none;
  color: var(--store-forest);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 1180px) {
  .site-navbar {
    gap: 1rem;
  }

  .nav-center {
    gap: 0.9rem;
  }

  .search-box {
    width: min(18rem, 24vw);
  }

  .action-label {
    display: none;
  }

  .action-item {
    width: 2.75rem;
    padding: 0;
  }
}

@media (max-width: 900px) {
  .site-navbar {
    justify-content: space-between;
    gap: 0.6rem;
  }

  .mobile-menu-toggle.btn {
    display: grid;
    order: 2;
    width: 2.75rem;
    height: 2.75rem;
    min-height: 2.75rem;
  }

  .header-actions {
    order: 3;
  }

  .nav-center {
    display: none;
    flex: 1 0 100%;
    order: 4;
    flex-direction: column;
    align-items: stretch;
    padding: 0.7rem 0 1rem;
    border-top: 1px solid var(--store-border);
  }

  .nav-center--open {
    display: flex;
  }

  .nav-links {
    flex-wrap: wrap;
    gap: 0.4rem 1.2rem;
  }

  .nav-links a {
    padding: 0.55rem 0;
  }

  .search-box {
    width: 100%;
  }
}

@media (max-width: 540px) {
  .site-navbar {
    width: min(100% - 2rem, 1320px);
  }

  .brand-mark {
    width: 2.45rem;
    height: 2.45rem;
  }

  .brand-copy strong {
    font-size: 1.1rem;
  }

  .brand-copy small {
    display: none;
  }

  .header-actions {
    gap: 0;
  }

  .action-item {
    width: 2.5rem;
    min-height: 2.75rem;
  }

  .cart-count {
    left: auto;
    right: 0;
  }

  .suggestion-item {
    grid-template-columns: 2.5rem minmax(0, 1fr) auto;
    gap: 0.5rem;
  }

  .suggestion-cover {
    width: 2.5rem;
    height: 2.5rem;
  }

  .suggestion-price {
    font-size: 0.74rem;
  }
}

.language-switch{position:relative;isolation:isolate;display:inline-flex;flex:0 0 auto;align-items:center;gap:.1rem;padding:.18rem;background:var(--store-mint-soft);border-radius:999px}.language-switch::before{position:absolute;z-index:-1;top:.18rem;bottom:.18rem;left:.18rem;width:calc(50% - .18rem);border-radius:999px;background:var(--store-forest);content:"";transition:transform .28s cubic-bezier(.2,.8,.2,1)}.language-switch--en::before{transform:translateX(100%)}.language-switch button{position:relative;min-width:2rem;padding:.35rem .42rem;color:var(--store-text-muted);background:transparent;border:0;border-radius:999px;font-size:.68rem;font-weight:750;cursor:pointer;transition:color .2s ease}.language-switch button.active{color:#fff;background:transparent}.header-actions{gap:.72rem}.header-actions .language-switch{margin-left:.3rem}@media(max-width:900px){.header-actions{gap:.42rem}}@media(max-width:540px){.header-actions{gap:.2rem}.header-actions .language-switch{margin-left:.18rem}.language-switch button{min-width:1.65rem;padding:.35rem}}
@media (max-width: 540px) {
  .brand { gap: .4rem; }
  .brand-mark { width: 2.15rem; height: 2.15rem; }
  .brand-mark svg { width: 1.55rem; height: 1.55rem; }
  .brand-copy strong { font-size: .98rem; }
  .brand-copy small { display: block; font-size: .54rem; line-height: 1.05; white-space: nowrap; }
  .header-actions { gap: .1rem; }
  .action-item { width: 2rem; min-height: 2.5rem; }
  .header-actions .language-switch { margin-left: .05rem; }
  .language-switch button { min-width: 1.4rem; padding: .3rem .24rem; font-size: .62rem; }
  .mobile-menu-toggle.btn { width: 2.2rem; height: 2.2rem; min-height: 2.2rem; }
}
@media (max-width: 365px) {
  .brand-copy small { display: none; }
  .brand-mark { width: 2rem; height: 2rem; }
  .action-item { width: 1.85rem; }
  .mobile-menu-toggle.btn { width: 2rem; height: 2rem; min-height: 2rem; }
  .language-switch button { min-width: 1.3rem; padding: .28rem .2rem; }
}
.site-header { border-bottom: 0; background: rgba(255, 254, 251, .78); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); }
.site-navbar { background: transparent; }
</style>
