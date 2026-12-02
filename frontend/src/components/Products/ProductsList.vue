<script setup>
import { ref, onMounted, computed, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import api from "@/services/axios.js"
import { handleErrors } from "../../../errors/ErrorHandler.js"
import ErrorCard from "../../../errors/ErrorCard.vue"
import { useAlerts } from "@/components/alerts/useAlerts.js"
import { addToCart } from "@/components/Cart/cartLogic.js"
import { language } from "@/i18n.js"

const route = useRoute()
const router = useRouter()
const { showAlert } = useAlerts()

const products = ref([])
const categories = ref([])
const tags = ref([])

const isLoading = ref(false)
const fetchError = ref(null)

const selectedCategories = ref([])
const selectedTags = ref([])
const priceMin = ref(null)
const priceMax = ref(null)
const searchQuery = ref("")

const sortBy = ref("default")

const wishlistProductIds = ref(new Set())
const isWishlistActionLoading = ref(null)

const isAdmin = computed(() => {
  try {
    const userStr = localStorage.getItem("user")
    if (!userStr) return false
    const user = JSON.parse(userStr)
    const roles = user.roles || user.Roles || []
    return roles.includes("Admin")
  } catch (e) {
    return false
  }
})

const ratingValue = (value) => Math.max(0, Math.min(5, Number(value) || 0))
const ratingFill = (value) => ratingValue(value) * 20 + "%"
const starFillPercent = (value, star) => Math.round(Math.max(0, Math.min(1, ratingValue(value) - star + 1)) * 100)
const formatRating = (value) => ratingValue(value).toLocaleString(language.value==="pl"?"pl-PL":"en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const reviewCountLabel=(count)=>{const n=Math.max(0,Number(count)||0);if(!n)return "";if(language.value==="en")return n+(n===1?" review":" reviews");if(n===1)return "1 opinia";const d=n%10,d2=n%100;return d>=2&&d<=4&&(d2<12||d2>14)?n+" opinie":n+" opinii"}
const ratingAriaLabel = (product) => Number(product.liczbaOpinii) > 0
  ? (language.value === "en" ? "Rating " + formatRating(product.sredniaOcena) + " out of 5" : "Ocena " + formatRating(product.sredniaOcena) + " na 5")
  : (language.value === "en" ? "This game has no ratings yet" : "Ta gra nie ma jeszcze ocen")

watch(
  () => route.query.search,
  (newSearch) => {
    searchQuery.value = newSearch || ""
  },
  { immediate: true },
)

const loadData = async () => {
  isLoading.value = true
  fetchError.value = null
  wishlistProductIds.value.clear()

  try {
    const [categoriesResponse, productsResponse] = await Promise.all([
      api.get("categories"),
      api.get("products"),
    ])

    categories.value = categoriesResponse.data
    products.value = productsResponse.data

    const uniqueTags = new Map()
    products.value.forEach((product) => {
      product.tagi.forEach((tag) => {
        if (!uniqueTags.has(tag.idTagu)) {
          uniqueTags.set(tag.idTagu, tag)
        }
      })
    })
    tags.value = Array.from(uniqueTags.values())

    const token = localStorage.getItem("token")
    if (token) {
      try {
        const wishlistResponse = await api.get("users/wishlist")
        wishlistProductIds.value = new Set(
          wishlistResponse.data.map((item) => item.productId),
        )
      } catch (wishlistError) {
        console.warn(
          "Could not fetch user wishlist on products page:",
          wishlistError,
        )
      }
    }
  } catch (error) {
    handleErrors(error, fetchError)
  } finally {
    isLoading.value = false
  }
}

const toggleWishlist = async (product) => {
  if (!product || isWishlistActionLoading.value) return

  const token = localStorage.getItem("token")
  if (!token) {
    showAlert({
      type: "warning",
      message: "Zaloguj się, aby dodać grę do ulubionych.",
      position: "top-right",
      duration: 5000,
    })
    return
  }

  isWishlistActionLoading.value = product.idProduktu

  try {
    const isInWishlist = wishlistProductIds.value.has(product.idProduktu)
    if (isInWishlist) {
      await api.delete(`users/wishlist/${product.idProduktu}`)
      wishlistProductIds.value.delete(product.idProduktu)
      showAlert({
        type: "success",
        message: "Usunięto grę z ulubionych.",
        position: "top-right",
      })
    } else {
      await api.post(`users/wishlist/${product.idProduktu}`)
      wishlistProductIds.value.add(product.idProduktu)
      showAlert({
        type: "success",
        message: "Dodano grę do ulubionych.",
        position: "top-right",
      })
    }
  } catch (error) {
    const errorMsg = error.response?.data?.error || "Nie udało się zmienić ulubionych."
    showAlert({ type: "error", message: errorMsg, position: "top-right" })
  } finally {
    isWishlistActionLoading.value = null
  }
}

const filteredProducts = computed(() => {
  let result = products.value.filter((product) => {
    if (!isAdmin.value && product.czyUkryty) {
      return false
    }

    if (selectedCategories.value.length > 0) {
      const hasCategory = product.kategorie.some((c) =>
        selectedCategories.value.includes(c.idKategorii),
      )
      if (!hasCategory) return false
    }

    if (selectedTags.value.length > 0) {
      const hasTag = product.tagi.some((t) =>
        selectedTags.value.includes(t.idTagu),
      )
      if (!hasTag) return false
    }

    if (priceMin.value !== null && priceMin.value !== "") {
      if (product.cena < parseFloat(priceMin.value)) return false
    }

    if (priceMax.value !== null && priceMax.value !== "") {
      if (product.cena > parseFloat(priceMax.value)) return false
    }

    if (searchQuery.value.trim() !== "") {
      const query = searchQuery.value.toLowerCase().trim()
      const fullName =
        `${product.autorImie} ${product.autorNazwisko}`.toLowerCase()
      const productName = product.nazwaProduktu.toLowerCase()

      if (!fullName.includes(query) && !productName.includes(query)) {
        return false
      }
    }

    return true
  })

  if (sortBy.value === "price-asc") {
    result.sort((a, b) => a.cena - b.cena)
  } else if (sortBy.value === "price-desc") {
    result.sort((a, b) => b.cena - a.cena)
  }

  return result
})

onMounted(() => {
  loadData()
})

const handleAdd = async (product) => {
  addToCart(product, showAlert)
}
</script>

<template>
  <main class="shop-page">
    <div class="shop-toolbar container">
      <div class="toolbar-left">
        <h1 class="page-title">Product Catalog</h1>
        <p class="results-count" v-if="!isLoading && !fetchError">
          Showing <strong>{{ filteredProducts.length }}</strong> results
        </p>
      </div>
      <div class="toolbar-right">
        <div class="sort-box">
          <label>Sort by:</label>
          <select class="sort-select" v-model="sortBy">
            <option value="default">Best Match</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>

    <div class="shop-layout container">
      <aside class="filters-sidebar">
        <div class="filter-card">
          <h3 class="filter-title">Categories</h3>
          <div class="filter-options">
            <div v-if="isLoading&&!categories.length" class="filter-skeleton-list" aria-hidden="true"><span v-for="line in 4" :key="line"></span></div>
            <label
              class="custom-checkbox"
              v-for="cat in categories"
              :key="cat.idKategorii"
            >
              <input
                type="checkbox"
                :value="cat.idKategorii"
                v-model="selectedCategories"
              />
              <span class="checkmark"></span>
              <span class="label-text">{{ $t(cat.nazwaKategorii) }}</span>
            </label>
          </div>
        </div>

        <div class="filter-card" v-if="tags.length>0||isLoading">
          <h3 class="filter-title">Tags</h3>
          <div class="filter-options">
            <div v-if="isLoading&&!tags.length" class="filter-skeleton-list" aria-hidden="true"><span v-for="line in 3" :key="line"></span></div>
            <label
              class="custom-checkbox"
              v-for="tag in tags"
              :key="tag.idTagu"
            >
              <input
                type="checkbox"
                :value="tag.idTagu"
                v-model="selectedTags"
              />
              <span class="checkmark"></span>
              <span class="label-text">{{ $t(tag.nazwaTagu) }}</span>
            </label>
          </div>
        </div>

        <div class="filter-card">
          <h3 class="filter-title">Price Range</h3>
          <div class="price-inputs">
            <div class="input-wrapper">
              <span class="currency">PLN</span>
              <input
                type="number"
                placeholder="Min"
                v-model="priceMin"
                class="filter-input"
                min="0"
              />
            </div>
            <span class="price-separator">-</span>
            <div class="input-wrapper">
              <span class="currency">PLN</span>
              <input
                type="number"
                placeholder="Max"
                v-model="priceMax"
                class="filter-input"
                min="0"
              />
            </div>
          </div>
        </div>

        <div class="filter-card">
          <h3 class="filter-title">Search</h3>
          <div class="search-wrapper">
            <i class="fa-solid fa-magnifying-glass search-icon"></i>
            <input
              type="text"
              placeholder="Search games or designers..."
              v-model="searchQuery"
              @input="
                () =>
                  router.replace({
                    query: { ...route.query, search: searchQuery },
                  })
              "
              class="filter-input full-width with-icon"
            />
          </div>
        </div>
      </aside>

      <section class="products-list" aria-live="polite">
        <div v-if="isLoading" class="product-skeleton-grid" :aria-label="$t('Loading catalog...')">
          <article v-for="card in 6" :key="card" class="product-skeleton-card" aria-hidden="true">
            <span class="skeleton-cover"></span><span class="skeleton-line skeleton-line--wide"></span>
            <span class="skeleton-line skeleton-line--medium"></span><span class="skeleton-line"></span>
          </article></div>
        <ErrorCard v-else-if="fetchError" :message="fetchError.message" @retry="loadData" />
        <div v-else-if="filteredProducts.length===0" class="no-results">
          <div class="no-results-icon">
            <i class="fa-solid fa-box-open"></i>
          </div>
          <h3>No products match your criteria</h3>
          <p>Try clearing some filters or searching for something else.</p>
          <button
            class="clear-filters-btn"
            @click="
              () => {
                selectedCategories = []
                selectedTags = []
                priceMin = null
                priceMax = null
                searchQuery = ''
                router.replace({ query: {} })
              }
            "
          >
            Clear all filters
          </button>
        </div>

        <div v-else class="products-list">
        <div
          class="product-card"
          v-for="item in filteredProducts"
          :key="item.idProduktu"
        >
          <div class="product-image-box">
            <router-link
              :to="`/products/${item.idProduktu}`"
              class="image-link"
            >
              <img
                v-if="item.zdjecie"
                :src="item.zdjecie"
                :alt="item.nazwaProduktu"
                class="product-image"
              />
              <i v-else class="fa-regular fa-image"></i>
            </router-link>
          </div>

          <div class="product-info">
            <div class="product-header">
              <div class="title-wrap">
                <h2 class="product-name">
                  <router-link
                    :to="`/products/${item.idProduktu}`"
                    class="product-title-link"
                  >
                    {{ item.nazwaProduktu }}
                  </router-link>
                  <span v-if="item.czyUkryty" class="badge-hidden">
                    <i class="fa-solid fa-eye-slash"></i> Ukryty
                  </span>
                </h2>
                <p class="product-author">
                  Projektant
                  <strong>{{ item.autorImie }} {{ item.autorNazwisko }}</strong>
                  <span class="dot-separator" v-if="item.dataWydania">•</span>
                  <span class="publish-date" v-if="item.dataWydania">{{ item.dataWydania }}</span>
                </p>
                <div class="product-rating">
                  <div class="rating-stars" role="img" :aria-label="ratingAriaLabel(item)">
                    <span v-for="star in 5" :key="star" class="rating-star">
                      <span class="rating-star-base" aria-hidden="true">☆</span>
                      <span class="rating-star-fill" :style="{ clipPath: 'inset(0 ' + (100 - starFillPercent(item.sredniaOcena, star)) + '% 0 0)' }" aria-hidden="true">★</span>
                    </span>
                  </div>
                  <strong v-if="Number(item.liczbaOpinii) > 0" class="rating-value">{{ formatRating(item.sredniaOcena) }}</strong>
                  <span v-if="Number(item.liczbaOpinii)>0" class="rating-count">{{ reviewCountLabel(item.liczbaOpinii) }}</span>
                </div>
              </div>
              <div class="price-wrap">
              <template v-if="item.promocjaWProc > 0">
                <span class="old-price">{{ item.cena.toFixed(2) }} <small>PLN</small></span>
                <span class="current-price discounted">
                  {{ (item.cena * (1 - item.promocjaWProc / 100)).toFixed(2) }} <small>PLN</small>
                </span>
              </template>
              <template v-else>
                <span class="current-price">{{ item.cena.toFixed(2) }} <small>PLN</small></span>
              </template>
            </div>
            </div>

            <div class="product-tags">
              <span class="tag" v-for="tag in item.tagi" :key="tag.idTagu">
                {{ $t(tag.nazwaTagu) }}
              </span>
            </div>

            <p class="product-description">
              {{
                item.opis
                  ? item.opis
                  : "Opis tej gry nie został jeszcze dodany."
              }}
            </p>

            <div class="product-actions">
              <button v-on:click="handleAdd(item)" class="action-btn cart-btn">
                <i class="fa-solid fa-cart-shopping"></i> Dodaj do koszyka
              </button>
              <div class="secondary-actions">
                <button
                  class="icon-btn wishlist-btn"
                  :class="{
                    'is-active': wishlistProductIds.has(item.idProduktu),
                    'is-loading': isWishlistActionLoading === item.idProduktu,
                  }"
                  :title="
                    wishlistProductIds.has(item.idProduktu)
                      ? 'Usuń z ulubionych'
                      : 'Dodaj do ulubionych'
                  "
                  @click="toggleWishlist(item)"
                  :disabled="isWishlistActionLoading === item.idProduktu"
                >
                  <i
                    v-if="isWishlistActionLoading === item.idProduktu"
                    class="fa-solid fa-spinner fa-spin"
                  ></i>
                  <i
                    v-else
                    :class="[
                      'fa-heart',
                      wishlistProductIds.has(item.idProduktu)
                        ? 'fa-solid'
                        : 'fa-regular',
                    ]"
                  ></i>
                </button>
                <router-link :to="`/products/${item.idProduktu}`">
                  <button class="icon-btn" title="Show the Product">
                    <i class="fa-solid fa-expand"></i>
                  </button>
                </router-link>
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.shop-page {
  font-family: inherit;
  background-color: #f8fcfa;
  color: #150e24;
  padding: 10rem 0 13rem 0;
}

.container {
  max-width: 1280px;
  width: 100%;
  margin: 0 auto;
  padding: 0 2rem;
}

.shop-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 2.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #dfede6;
}

.page-title {
  color: #17443a;
  font-size: 2.2rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  letter-spacing: -0.5px;
}

.results-count {
  color: #637a70;
  font-size: 1rem;
  margin: 0;
}

.results-count strong {
  color: #17443a;
  font-weight: 600;
}

.sort-box {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  color: #4a5d54;
  font-weight: 500;
}

.sort-select {
  padding: 0.6rem 2.5rem 0.6rem 1rem;
  border: 1px solid #dcdcdc;
  border-radius: 8px;
  background-color: #ffffff;
  outline: none;
  color: #150e24;
  font-family: inherit;
  font-weight: 500;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2317443a%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem top 50%;
  background-size: 0.65rem auto;
}

.status-message.loading {
  text-align: center;
  font-size: 1.2rem;
  color: #237a61;
  padding: 5rem 0;
}

.no-results {
  text-align: center;
  padding: 5rem 2rem;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
  border: 1px solid #dfede6;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.no-results-icon {
  width: 80px;
  height: 80px;
  background-color: #eaf7f1;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.no-results-icon i {
  font-size: 2.5rem;
  color: #237a61;
}

.no-results h3 {
  color: #17443a;
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
}

.no-results p {
  color: #637a70;
  margin-bottom: 2rem;
}

.clear-filters-btn {
  background-color: #16765f;
  color: white;
  border: none;
  padding: 0.8rem 2rem;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.clear-filters-btn:hover {
  background-color: #115943;
}

.shop-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 3.5rem;
  align-items: start;
}

.filters-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.filter-card {
  background: #ffffff;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
  border: 1px solid #dfede6;
}

.filter-title {
  color: #16765f;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 700;
  margin: 0 0 1.2rem 0;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.custom-checkbox {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  user-select: none;
  color: #4a5d54;
  font-size: 0.95rem;
  transition: color 0.2s ease;
}

.custom-checkbox:hover {
  color: #16765f;
}

.custom-checkbox input {
  display: none;
}

.checkmark {
  width: 20px;
  height: 20px;
  background-color: #ffffff;
  border: 2px solid #dcdcdc;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.custom-checkbox input:checked ~ .checkmark {
  background-color: #16765f;
  border-color: #16765f;
}

.custom-checkbox input:checked ~ .checkmark::after {
  content: "\f00c";
  font-family: "Font Awesome 6 Free";
  font-weight: 900;
  color: white;
  font-size: 11px;
}

.price-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.input-wrapper {
  position: relative;
  width: 100%;
}

.currency {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.8rem;
  color: #637a70;
  pointer-events: none;
}

.filter-input {
  width: 100%;
  padding: 0.7rem 0.7rem 0.7rem 2.2rem;
  border: 1px solid #dcdcdc;
  border-radius: 6px;
  outline: none;
  font-family: inherit;
  color: #150e24;
  font-weight: 500;
  transition: border-color 0.3s ease;
}

.filter-input:focus {
  border-color: #237a61;
}

.price-separator {
  color: #637a70;
}

.search-wrapper {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #637a70;
}

.filter-input.with-icon {
  padding-left: 2.5rem;
}

.products-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.product-card {
  display: flex;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
  overflow: hidden;
  transition:
    box-shadow 0.3s ease,
    transform 0.3s ease;
  border: 1px solid #dfede6;
  padding: 1.5rem;
  gap: 2rem;
}

.product-card:hover {
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
  transform: translateY(-3px);
  border-color: #cce8da;
}

.product-image-box {
  width: 200px;
  height: 300px;
  background-color: #f4f8f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #dcdcdc;
  font-size: 4rem;
  flex-shrink: 0;
  overflow: hidden;
}

.image-link {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: inherit;
  text-decoration: none;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: fill;
  border-radius: 8px;
}

.product-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: center;
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.product-name {
  color: #17443a;
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0 0 0.3rem 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.product-author {
  color: #637a70;
  font-size: 0.95rem;
  margin: 0;
}

.product-author strong {
  color: #150e24;
  font-weight: 500;
}

.dot-separator {
  margin: 0 0.5rem;
  color: #dcdcdc;
}

.current-price {
  color: #17443a;
  font-size: 1.4rem;
  font-weight: 700;
}

.current-price small {
  font-size: 0.9rem;
  color: #637a70;
  font-weight: 500;
}

.old-price {
  color: #899b91;
  text-decoration: line-through;
  font-size: 1rem;
  font-weight: 500;
  display: block;
}

.current-price.discounted {
  color: var(--store-primary);
}

.product-tags {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.2rem;
  margin-top: 0.5rem;
}

.tag {
  background-color: #eaf7f1;
  color: #237a61;
  font-size: 0.75rem;
  padding: 0.3rem 0.8rem;
  border-radius: 6px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.product-description {
  color: #4a5d54;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0 0 1.5rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.cart-btn {
  background-color: #16765f;
  color: #ffffff;
  border: none;
  padding: 0.8rem 1.8rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;
}

.cart-btn:hover {
  background-color: #115943;
  transform: translateY(-2px);
}

.secondary-actions {
  display: flex;
  gap: 0.8rem;
}

.icon-btn {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background-color: #16765f;
  border: 1px solid #dfede6;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-btn:hover {
  background-color: #115943;
}

/* WISHLIST STYLE AND ANIMATION */
.wishlist-btn {
  background-color: #ffffff;
  color: #637a70;
  border: 1px solid #dfede6;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.wishlist-btn:hover:not(:disabled) {
  background-color: var(--store-mint);
  border-color: var(--store-mint);
  color: var(--store-primary);
  transform: translateY(-2px) scale(1.05);
}

.wishlist-btn.is-active {
  background-color: var(--store-mint);
  border-color: var(--store-mint);
  color: var(--store-primary);
}

.wishlist-btn.is-active i.fa-solid {
  animation: heart-pop 0.7s ease-in-out both;
}

.wishlist-btn.is-loading {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  background-color: #f4f8f5;
  color: #237a61;
}

@keyframes heart-pop {
  0% {
    transform: scale(1);
  }
  20% {
    transform: scale(1.65);
  }
  40% {
    transform: scale(0.8);
  }
  60% {
    transform: scale(1.25);
  }
  80% {
    transform: scale(0.95);
  }
  100% {
    transform: scale(1);
  }
}
/* END OF WISHLIST STYLE AND ANIMATION */

.product-title-link {
  text-decoration: none;
  color: inherit;
  transition: color 0.2s ease;
}

.product-title-link:hover {
  color: #237a61;
}

.badge-hidden {
  font-size: 0.7rem;
  background-color: #fdf2f4;
  color: #e03a5b;
  padding: 3px 6px;
  border-radius: 6px;
  margin-left: 8px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

@media (max-width: 1024px) {
  .shop-layout {
    grid-template-columns: 240px 1fr;
    gap: 2rem;
  }
}

@media (max-width: 850px) {
  .shop-layout {
    grid-template-columns: 1fr;
  }

  .filters-sidebar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 1.5rem;
  }
}

@media (max-width: 650px) {
  .product-card {
    flex-direction: column;
    padding: 1.2rem;
    gap: 1rem;
  }

  .product-image-box {
    width: 100%;
    height: 350px;
  }

  .product-header {
    flex-direction: column;
    gap: 0.8rem;
  }

  .price-wrap {
    margin-top: 0.5rem;
  }

  .shop-toolbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.5rem;
  }
}
.product-card { border: 0; }
.icon-btn, .wishlist-btn { border: 0; }
.wishlist-btn:hover:not(:disabled), .wishlist-btn.is-active { background-color: var(--store-mint); color: var(--store-primary); }
.current-price.discounted { color: var(--store-primary); }
.product-rating { display: flex; align-items: center; flex-wrap: wrap; gap: 0.42rem; margin-top: 0.5rem; color: var(--store-text-muted); font-size: 0.82rem; }
.product-rating .rating-stars { font-size: 0.92rem; }
.rating-stars { position: relative; display: inline-block; color: #d9e5dd; letter-spacing: 0.08em; line-height: 1; white-space: nowrap; }
.rating-stars-track { display: block; color: #d9e5dd; }
.rating-stars-fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; color: #e5a93a; white-space: nowrap; }
.rating-value { color: var(--store-forest); font-weight: 800; }
.rating-count{color:var(--store-text-muted)}
.product-skeleton-grid{display:grid;gap:1rem}
.product-skeleton-card{display:grid;grid-template-columns:8rem 1fr;gap:.65rem 1rem;min-height:10rem;padding:1rem;background:#fff;border-radius:1rem;box-shadow:0 10px 28px rgba(23,60,48,.045)}
.skeleton-cover{grid-row:span 3;min-height:8rem;border-radius:.7rem}
.skeleton-line,.skeleton-cover,.filter-skeleton-list span{display:block;background:linear-gradient(100deg,#edf3ef 20%,#f8fbf9 40%,#edf3ef 60%);background-size:220% 100%;animation:catalog-shimmer 1.25s ease-in-out infinite}
.skeleton-line{width:70%;height:.8rem;margin-top:.4rem;border-radius:999px}.skeleton-line--wide{width:92%;height:1rem}.skeleton-line--medium{width:56%}
.filter-skeleton-list{display:grid;gap:.65rem;padding:.35rem 0}.filter-skeleton-list span{height:.8rem;border-radius:999px}
@keyframes catalog-shimmer{to{background-position:-220% 0}}
@media(prefers-reduced-motion:reduce){.skeleton-line,.skeleton-cover,.filter-skeleton-list span{animation:none}}
@media(max-width:650px){.product-skeleton-card{grid-template-columns:1fr}.skeleton-cover{grid-row:auto;height:12rem}}
.status-message.loading { display: flex; flex-direction: column; align-items: center; gap: 0.45rem; padding: 2.75rem 0; font-size: 0.92rem; }
.status-message.loading i { font-size: 0.82rem; }
.rating-stars { position: relative; display: block; width: 5em; height: 1em; flex: 0 0 5em; line-height: 1; vertical-align: middle; }
.rating-stars-track, .rating-stars-fill { position: absolute; inset: 0; display: flex; width: 100%; height: 100%; overflow: hidden; }
.rating-stars-track { color: #d9e5dd; }
.rating-stars-fill { color: #e5a93a; }
.rating-stars svg { display: block; flex: 0 0 1em; width: 1em; height: 1em; fill: currentColor; }
.rating-stars{position:relative;display:inline-flex;align-items:center;gap:.04em;width:auto;height:1em;flex:0 0 auto;line-height:1;white-space:nowrap}.rating-star{position:relative;display:inline-block;width:1em;height:1em;flex:0 0 1em;line-height:1}.rating-star-base,.rating-star-fill{position:absolute;inset:0;display:block;width:100%;height:100%;fill:currentColor}.rating-star-base{color:#d9e5dd}.rating-star-fill{color:#e5a93a;pointer-events:none}
.rating-stars{display:inline-flex;align-items:center;gap:.04em;width:auto;height:auto;flex:0 0 auto;line-height:1;white-space:nowrap;vertical-align:middle}.rating-star{position:relative;display:inline-grid;place-items:center;width:1.15em;height:1.15em;flex:0 0 1.15em;line-height:1;font-family:"Segoe UI Symbol","Apple Symbols",sans-serif;font-size:1em}.rating-star-base,.rating-star-fill{display:block;width:100%;height:100%;font-size:1.08em;line-height:1;text-align:center;white-space:nowrap}.rating-star-base{color:#d9e5dd}.rating-star-fill{position:absolute;inset:0;overflow:hidden;color:#e5a93a;pointer-events:none}
.filter-card { background: transparent; border: 0; box-shadow: none; }
.filters-sidebar { padding: .8rem 1.2rem; gap: 0; border: 0; border-radius: 1.25rem; background: #fff; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03); }
.filter-card { padding: 1.2rem .25rem; border: 0; border-radius: 0; background: transparent; box-shadow: none; }
.shop-page { --catalog-card-surface: #ffffff; }
.filters-sidebar, .product-card { background-color: var(--catalog-card-surface); }
.price-inputs .currency { left: auto; right: .7rem; }
.price-inputs .filter-input { padding: .7rem 2.5rem .7rem .75rem; text-align: left; }
.price-inputs .filter-input::placeholder { text-align: left; }
</style>
