<script setup>
import { ref, onMounted, watch, computed, nextTick } from "vue"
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

const product = ref(null)
const currentTab = ref("Description")
const isLoading = ref(false)
const fetchError = ref(null)
const isInWishlist = ref(false)
const isWishlistActionLoading = ref(false)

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

const stockClass = computed(() => {
  if (!product.value) return ""
  const stock = product.value.stanMagazynowy
  if (stock > 10) return "stock-high"
  if (stock > 0) return "stock-medium"
  return "stock-empty"
})

const ratingValue = (value) => Math.max(0, Math.min(5, Number(value) || 0))
const ratingFill = (value) => ratingValue(value) * 20 + "%"
const starFillPercent = (value, star) => Math.round(Math.max(0, Math.min(1, ratingValue(value) - star + 1)) * 100)
const formatRating = (value) => ratingValue(value).toLocaleString(language.value==="pl"?"pl-PL":"en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const reviewCountLabel=(count)=>{const n=Math.max(0,Number(count)||0);if(!n)return "";if(language.value==="en")return n+(n===1?" review":" reviews");if(n===1)return "1 opinia";const d=n%10,d2=n%100;return d>=2&&d<=4&&(d2<12||d2>14)?n+" opinie":n+" opinii"}
const starLabel = (star) => language.value === "en" ? "Choose a rating of " + star + " out of 5" : "Wybierz ocenę " + star + " na 5"
const reviewRatingLabel = (review) => language.value === "en" ? "Rating " + review.ocena + " out of 5" : "Ocena " + review.ocena + " na 5"
const ratingAriaLabel = (item) => Number(item?.liczbaOpinii) > 0
  ? (language.value === "en" ? "Rating " + formatRating(item.sredniaOcena) + " out of 5" : "Ocena " + formatRating(item.sredniaOcena) + " na 5")
  : (language.value === "en" ? "This game has no ratings yet" : "Ta gra nie ma jeszcze ocen")
const stockLabel = () => Number(product.value?.stanMagazynowy) > 0
  ? (language.value === "en" ? Number(product.value.stanMagazynowy) + " in stock" : Number(product.value.stanMagazynowy) + " szt. w magazynie")
  : (language.value === "en" ? "Temporarily unavailable" : "Chwilowo niedostępna")
const formatReleaseDate = (value) => {
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? value + "T00:00:00" : value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(language.value==="pl"?"pl-PL":"en-GB", { year: "numeric", month: "long", day: "numeric" }).format(date)
}

const loadProduct = async (idFromRoute = null) => {
  window.scrollTo(0, 0)
  isLoading.value = true
  fetchError.value = null
  product.value = null
  currentTab.value = "Description"
  isInWishlist.value = false

  try {
    const id = idFromRoute || route.params.id
    if (!id) return

    const response = await api.get(`products/${id}`)
    
    // ZABEZPIECZENIE: Jeśli produkt jest ukryty, a użytkownik nie jest adminem - wyrzuć błąd
    if (response.data.czyUkryty && !isAdmin.value) {
      throw new Error("Product not found")
    }

    product.value = response.data

    const related = Array.isArray(product.value.relatedProducts) ? product.value.relatedProducts : []
    const visibleRelated = isAdmin.value ? related : related.filter((item) => !item.czyUkryty)
    if (visibleRelated.length) product.value.relatedProducts = visibleRelated
    else {
      try {
        const all = await api.get("products")
        const candidates = (Array.isArray(all.data) ? all.data : []).filter((item) => item.idProduktu !== product.value.idProduktu && (isAdmin.value || !item.czyUkryty))
        for (let i=candidates.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [candidates[i],candidates[j]]=[candidates[j],candidates[i]] }
        product.value.relatedProducts = candidates.slice(0,4)
      } catch { product.value.relatedProducts = [] }
    }

    const token = localStorage.getItem("token")
    if (token) {
      try {
        const wishlistResponse = await api.get("users/wishlist")
        isInWishlist.value = wishlistResponse.data.some(
          (item) => item.productId === product.value.idProduktu,
        )
      } catch (wishlistError) {
        console.warn("Could not fetch wishlist status:", wishlistError)
        isInWishlist.value = false
      }
    }
  } catch (error) {
    // Złapane zabezpieczenie pokaże, że produktu nie ma (404)
    if (error.message === "Product not found") {
      fetchError.value = { message: "The product you are looking for does not exist or has been removed." }
    } else {
      handleErrors(error, fetchError)
    }
  } finally {
    isLoading.value = false
  }
}

const toggleWishlist = async () => {
  if (!product.value || isWishlistActionLoading.value) return

  const token = localStorage.getItem("token")
  if (!token) {
    showAlert({
      type: "error",
      message: "Zaloguj się, aby dodać grę do ulubionych.",
      position: "top-right",
    })
    return
  }

  isWishlistActionLoading.value = true
  fetchError.value = null

  try {
    if (isInWishlist.value) {
      await api.delete(`users/wishlist/${product.value.idProduktu}`)
      isInWishlist.value = false
      showAlert({
        type: "success",
        message: "Product removed from wishlist!",
        position: "top-right",
      })
    } else {
      await api.post(`users/wishlist/${product.value.idProduktu}`)
      isInWishlist.value = true
      showAlert({
        type: "success",
        message: "Product added to wishlist!",
        position: "top-right",
      })
    }
  } catch (error) {
    handleErrors(error, fetchError)
    showAlert({
      type: "error",
      message: fetchError.value?.message || "Failed to update wishlist.",
      position: "top-right",
    })
  } finally {
    isWishlistActionLoading.value = false
  }
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      loadProduct(newId)
    }
  },
)

const handleAdd = async () => {
  addToCart(product.value, showAlert)
}

onMounted(() => {
  loadProduct()
})

const isUserLoggedIn = computed(() => !!localStorage.getItem("token"))
const reviewForm = ref({ rating: 5, comment: "" })
const isSubmittingReview = ref(false)

const setRating = (star) => {
  reviewForm.value.rating = star
}

const showReviews = async () => {
  currentTab.value = "Reviews"
  await nextTick()
  document.getElementById("product-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" })
}

const submitReview = async () => {
  if (!reviewForm.value.comment.trim()) {
    showAlert({ type: "error", message: "Wpisz treść opinii.", position: "top-right" })
    return
  }

  isSubmittingReview.value = true
  try {
    await api.post("reviews", {
      idProduktu: product.value.idProduktu,
      ocena: reviewForm.value.rating,
      komentarz: reviewForm.value.comment,
    })
    
    showAlert({ type: "success", message: "Dodano opinię.", position: "top-right" })
    reviewForm.value.comment = ""
    reviewForm.value.rating = 5
    await loadProduct() 
  } catch (error) {
    showAlert({ type: "error", message: "Nie udało się dodać opinii.", position: "top-right" })
  } finally {
    isSubmittingReview.value = false
  }
}
</script>

<template>
  <main class="product-page">
    <div class="container">
      <Transition name="page-fade" mode="out-in">
        <div v-if="isLoading" class="status-message loading">
          <i class="fa-solid fa-spinner fa-spin"></i> Loading product...
        </div>

        <ErrorCard
          v-else-if="fetchError"
          :message="fetchError.message"
          @retry="loadProduct"
        />

        <div
          v-else-if="product"
          class="product-container"
          :key="product.idProduktu"
        >
          <section class="product-main">
            <div class="product-gallery">
              <div class="main-image-placeholder">
                <img
                  v-if="product.zdjecie"
                  :src="product.zdjecie"
                  :alt="product.nazwaProduktu"
                  class="main-product-image"
                />
                <i v-else class="fa-regular fa-image"></i>
              </div>
            </div>

            <div class="product-info-section">
              <div class="title-and-stock">
                <h1 class="product-title">
                  {{ product.nazwaProduktu }}
                  <span v-if="product.czyUkryty && isAdmin" class="badge-hidden">
                    <i class="fa-solid fa-eye-slash"></i> Ukryty
                  </span>
                </h1>
                <div class="availability-badge" :class="stockClass">
                  <i class="fa-solid fa-layer-group"></i>
                  {{ $t("Availability") }}: {{ product.stanMagazynowy }}
                </div>
              </div>

              <div class="product-rating-summary">
                <div class="rating-stars" role="img" :aria-label="ratingAriaLabel(product)">
                  <span v-for="star in 5" :key="star" class="rating-star">
                      <span class="rating-star-base" aria-hidden="true">☆</span>
                      <span class="rating-star-fill" :style="{ clipPath: 'inset(0 ' + (100 - starFillPercent(product.sredniaOcena, star)) + '% 0 0)' }" aria-hidden="true">★</span>
                    </span>
                </div>
                <strong v-if="Number(product.liczbaOpinii) > 0" class="rating-value">{{ formatRating(product.sredniaOcena) }}</strong>
                <button v-if="Number(product.liczbaOpinii)>0" class="rating-link" type="button" @click="showReviews">{{ reviewCountLabel(product.liczbaOpinii) }}</button>
              </div>
              <div class="price-box">
                <template v-if="product.promocjaWProc && Number(product.promocjaWProc) > 0">
                  <span class="old-price-detail">{{ product.cena.toFixed(2) }} PLN</span>
                  <span class="current-price discounted">
                    {{ (product.cena * (1 - Number(product.promocjaWProc) / 100)).toFixed(2) }} PLN
                  </span>
                </template>
                <template v-else>
                  <span class="current-price">{{ product.cena.toFixed(2) }}</span>
                  <span class="currency">PLN</span>
                </template>
              </div>


              <div class="product-actions">
                <button class="cart-btn" v-on:click="handleAdd" :disabled="product.stanMagazynowy === 0 || product.czyUkryty">
                  <i class="fa-solid fa-cart-shopping"></i> Dodaj do koszyka
                </button>
                <button
                  class="icon-btn"
                  :title="
                    isInWishlist ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'
                  "
                  @click="toggleWishlist"
                  :disabled="isWishlistActionLoading"
                >
                  <i
                    :class="[
                      'fa-heart',
                      isInWishlist ? 'fa-solid' : 'fa-regular',
                    ]"
                  ></i>
                </button>
              </div>

              <div class="meta-info">
                <div class="meta-row">
                  <strong>Categories:</strong>
                  <span class="meta-text">
                    <span
                      v-for="(cat, index) in product.kategorie"
                      :key="cat.idKategorii"
                    >
                      {{ $t(cat.nazwaKategorii) }}{{ index < product.kategorie.length - 1 ? ", " : "" }}
                    </span>
                  </span>
                </div>

                <div
                  class="meta-row"
                  v-if="product.tagi && product.tagi.length > 0"
                >
                  <strong>Tags:</strong>
                  <div class="product-tags">
                    <span
                      class="tag"
                      v-for="tag in product.tagi"
                      :key="tag.idTagu"
                    >
                      {{ $t(tag.nazwaTagu) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <nav id="product-tabs" class="tabs-navigation" role="tablist" aria-label="Informacje o grze">
            <button id="description-tab" class="tab-link" type="button" role="tab" aria-controls="description-panel" :aria-selected="currentTab === 'Description'" :class="{ active: currentTab === 'Description' }" @click="currentTab = 'Description'">Description</button>
            <button id="additional-tab" class="tab-link" type="button" role="tab" aria-controls="additional-panel" :aria-selected="currentTab === 'Additional Info'" :class="{ active: currentTab === 'Additional Info' }" @click="currentTab = 'Additional Info'">Additional Info</button>
            <button id="reviews-tab" class="tab-link" type="button" role="tab" aria-controls="product-reviews" :aria-selected="currentTab === 'Reviews'" :class="{ active: currentTab === 'Reviews' }" @click="currentTab = 'Reviews'">Reviews</button>
          </nav>
          <section v-if="currentTab !== 'Reviews'" class="product-information" aria-label="Informacje o grze">
            <article v-if="currentTab === 'Description'" id="description-panel" role="tabpanel" aria-labelledby="description-tab" class="information-card description-card">
              <p class="section-kicker">Poznaj grę</p>
              <h2 class="information-title">Description</h2>
              <p class="information-description">{{ product.opis?.trim() || $t("Description has not been added yet.") }}</p>
            </article>

            <article v-if="currentTab === 'Additional Info'" id="additional-panel" role="tabpanel" aria-labelledby="additional-tab" class="information-card specifications-card">
              <p class="section-kicker">W skrócie</p>
              <h2 class="information-title">Additional Info</h2>
              <dl class="product-specs">
                <div class="spec-row">
                  <dt>Projektant</dt>
                  <dd>{{ [product.autorImie, product.autorNazwisko].filter(Boolean).join(" ") || "Brak danych" }}</dd>
                </div>
                <div v-if="product.dataWydania" class="spec-row">
                  <dt>Data wydania</dt>
                  <dd>{{ formatReleaseDate(product.dataWydania) }}</dd>
                </div>
                <div class="spec-row">
                  <dt>Dostępność</dt>
                  <dd>{{ stockLabel() }}</dd>
                </div>
                <div class="spec-row">
                  <dt>Kategorie</dt>
                  <dd>{{ product.kategorie?.map((category) => $t(category.nazwaKategorii)).join(", ") || "Brak przypisanych kategorii" }}</dd>
                </div>
                <div class="spec-row">
                  <dt>Tagi</dt>
                  <dd class="spec-tags">
                    <span v-for="tag in product.tagi || []" :key="tag.idTagu" class="tag">{{ $t(tag.nazwaTagu) }}</span>
                    <span v-if="!product.tagi?.length">Brak tagów</span>
                  </dd>
                </div>
              </dl>
            </article>
          </section>

          <section v-if="currentTab === 'Reviews'" id="product-reviews" role="tabpanel" aria-labelledby="reviews-tab" class="product-reviews">
            <div class="reviews-heading">
              <div>
                <p class="section-kicker">Głosy graczy</p>
                <h2 class="information-title">Reviews</h2>
              </div>
              <div class="review-summary">
                <div class="rating-stars" role="img" :aria-label="ratingAriaLabel(product)">
                  <span v-for="star in 5" :key="star" class="rating-star">
                      <span class="rating-star-base" aria-hidden="true">☆</span>
                      <span class="rating-star-fill" :style="{ clipPath: 'inset(0 ' + (100 - starFillPercent(product.sredniaOcena, star)) + '% 0 0)' }" aria-hidden="true">★</span>
                    </span>
                </div>
                <strong v-if="Number(product.liczbaOpinii) > 0">{{ formatRating(product.sredniaOcena) }} / 5</strong>
                <span v-if="Number(product.liczbaOpinii)>0">{{ reviewCountLabel(product.liczbaOpinii) }}</span>
              </div>
            </div>

            <div v-if="isUserLoggedIn" class="add-review-section">
              <h3 class="add-review-title">Dodaj swoją opinię</h3>
              <div class="rating-select">
                <span class="info-label">Twoja ocena</span>
                <div class="stars-clickable" role="group" aria-label="Wybierz ocenę od 1 do 5">
                  <button
                    v-for="star in 5"
                    :key="star"
                    type="button"
                    class="star-btn"
                    :class="{ filled: star <= reviewForm.rating }"
                    :aria-label="starLabel(star)"
                    :aria-pressed="reviewForm.rating === star"
                    @click="setRating(star)"
                  >{{ star <= reviewForm.rating ? "★" : "☆" }}</button>
                </div>
                <span class="selected-rating">{{ reviewForm.rating }}/5</span>
              </div>
              <textarea
                v-model="reviewForm.comment"
                class="review-textarea"
                placeholder="Napisz, co sądzisz o tej grze…"
                rows="4"
              ></textarea>
              <button class="cart-btn review-submit" type="button" @click="submitReview" :disabled="isSubmittingReview">
                <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
                {{ isSubmittingReview ? "Wysyłanie…" : "Dodaj opinię" }}
              </button>
            </div>

            <div v-else class="login-prompt">
              <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
              <span>Zaloguj się, aby dodać ocenę i opinię.</span>
              <router-link to="/login">Zaloguj się</router-link>
            </div>

            <div v-if="product.opinie?.length" class="reviews-list">
              <article v-for="review in product.opinie" :key="review.idOpinii" class="review-item">
                <div class="review-header">
                  <div class="reviewer-avatar">{{ review.uzytkownikLogin?.charAt(0)?.toUpperCase() || "G" }}</div>
                  <div class="reviewer-details">
                    <strong class="user-login">{{ review.uzytkownikLogin || "Gracz" }}</strong>
                    <div class="review-stars" :aria-label="reviewRatingLabel(review)">
                      <span v-for="n in 5" :key="n" class="star" :class="{ filled: n <= review.ocena }" aria-hidden="true">{{ n <= review.ocena ? "★" : "☆" }}</span>
                      <span class="review-rating-number">{{ review.ocena }}/5</span>
                    </div>
                  </div>
                  <time class="review-date" :datetime="review.dataWystawienia">{{ new Date(review.dataWystawienia).toLocaleDateString(language.value === "pl" ? "pl-PL" : "en-GB") }}</time>
                </div>
                <p class="review-comment">{{ review.komentarz }}</p>
              </article>
            </div>
            <div v-else class="empty-state review-empty">
              <div class="empty-review-stars" role="img" :aria-label="language === 'en' ? 'No ratings' : 'Brak ocen'">
                <span v-for="star in 5" :key="star" aria-hidden="true">☆</span>
              </div>
            </div>
          </section>
          <section class="related-products">
            <div class="section-header">
              <h2 class="section-title">Podobne gry</h2>
              <div class="title-underline"></div>
            </div>

            <div
              v-if="
                product.relatedProducts && product.relatedProducts.length > 0
              "
              class="related-grid"
            >
              <div
                v-for="rel in product.relatedProducts"
                :key="rel.idProduktu"
                class="product-card"
              >
                <div class="product-image-box">
                  <router-link
                    :to="`/products/${rel.idProduktu}`"
                    class="image-link"
                  >
                    <img
                      v-if="rel.zdjecie"
                      :src="rel.zdjecie"
                      :alt="rel.nazwaProduktu"
                      class="product-image"
                    />
                    <i v-else class="fa-regular fa-image"></i>
                  </router-link>
                </div>

                <div class="product-card-info">
                  <div class="related-header">
                    <router-link
                      :to="`/products/${rel.idProduktu}`"
                      class="product-title-link"
                    >
                      <h3>
                        {{ rel.nazwaProduktu }}
                        <span v-if="rel.czyUkryty && isAdmin" class="badge-hidden">
                          <i class="fa-solid fa-eye-slash"></i>
                        </span>
                      </h3>
                    </router-link>
                    <div class="rating-stars related-rating-stars" role="img" :aria-label="ratingAriaLabel(rel)">
                      <span v-for="star in 5" :key="star" class="rating-star">
                      <span class="rating-star-base" aria-hidden="true">☆</span>
                      <span class="rating-star-fill" :style="{ clipPath: 'inset(0 ' + (100 - starFillPercent(rel.sredniaOcena, star)) + '% 0 0)' }" aria-hidden="true">★</span>
                    </span>
                    </div>
                  </div>
                  <div class="card-footer">
                    <p class="current-price small-price">
                      {{ rel.cena.toFixed(2) }} <small>PLN</small>
                    </p>
                    <router-link
                      :to="`/products/${rel.idProduktu}`"
                      class="view-btn"
                    >
                      <i class="fa-solid fa-arrow-right"></i>
                    </router-link>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="empty-state">
              <div class="empty-icon-wrap">
                <i class="fa-solid fa-box-open"></i>
              </div>
              <p>No related products for this item.</p>
            </div>
          </section>
        </div>
      </Transition>
    </div>
  </main>
</template>

<style scoped>
.page-fade-enter-active,
.page-fade-leave-active {
  transition:
    opacity 0.4s ease,
    transform 0.4s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(15px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-15px);
}

.product-page {
  font-family: "Nunito Sans", sans-serif;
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

.fade-in {
  animation: fadeIn 0.4s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.status-message.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  font-size: 1.1rem;
  color: #237a61;
  padding: 8rem 0;
  font-weight: 600;
}

.status-message.loading i {
  font-size: 1.1rem;
}

.product-main {
  display: flex;
  align-items: flex-start;
  gap: 4rem;
  margin-bottom: 5rem;
  background: #ffffff;
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(23, 68, 58, 0.04);
  border: 1px solid #edf7f2;
}

.product-gallery {
  display: flex;
  justify-content: center;
  flex: 0 0 auto;
}

.main-image-placeholder {
  width: 320px;
  height: 480px;
  background-color: #f4f8f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 5rem;
  color: #dcdcdc;
  overflow: hidden;
  flex-shrink: 0;
}

.main-product-image {
  width: 100%;
  height: 100%;
  object-fit: fill;
  border-radius: 12px;
}

.product-info-section {
  flex: 1;
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.title-and-stock {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 0.8rem;
}

.product-title {
  color: #17443a;
  font-size: 2.1rem;
  font-weight: 800;
  margin: 0;
  letter-spacing: -0.5px;
  line-height: 1.2;
  word-wrap: break-word;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.badge-hidden {
  font-size: 0.9rem;
  background-color: #fdf2f4;
  color: #e03a5b;
  padding: 4px 8px;
  border-radius: 6px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  letter-spacing: 0;
}

.availability-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 1rem;
  border-radius: 50px;
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
}

.stock-high {
  background-color: #e8f5e9;
  color: #2e7d32;
  border: 1px solid #c8e6c9;
}

.stock-medium {
  background-color: #fff3e0;
  color: #ef6c00;
  border: 1px solid #ffe0b2;
}

.stock-empty {
  background-color: #ffebee;
  color: #c62828;
  border: 1px solid #ffcdd2;
}

.product-rating-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 1.5rem;
}

.stars-container,
.review-stars,
.related-stars {
  color: #dfede6;
  font-size: 1rem;
  display: flex;
  gap: 3px;
}

.star.filled {
  color: #ffc416;
}

.count {
  color: #637a70;
  font-weight: 500;
  font-size: 0.9rem;
}

.price-box {
  margin-bottom: 1.5rem;
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
  padding-bottom: 0.8rem;
  border-bottom: 2px solid #edf7f2;
  width: max-content;
}

.old-price-detail {
  color: #899b91;
  text-decoration: line-through;
  font-size: 1.2rem;
  font-weight: 500;
  margin-right: 0.4rem;
}

.current-price.discounted {
  color: #14674f;
}

.current-price {
  color: #17443a;
  font-size: 1.6rem;
  font-weight: 800;
}

.currency {
  font-size: 1rem;
  color: #237a61;
  font-weight: 700;
}

.product-description {
  color: #4a5d54;
  font-size: 1rem;
  line-height: 1.8;
  margin: 0 0 2.5rem 0;
}

.product-actions {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  margin-bottom: 2.5rem;
}

.cart-btn {
  background-color: #16765f;
  color: #ffffff;
  border: none;
  padding: 1rem 2.2rem;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(22, 118, 95, 0.2);
}

.cart-btn:hover:not(:disabled) {
  background-color: #115943;
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(22, 118, 95, 0.3);
}

.cart-btn:disabled {
  background-color: #d0e0d8;
  cursor: not-allowed;
  box-shadow: none;
}

.icon-btn .fa-solid.fa-heart {
  color: #14674f;
}

.icon-btn {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background-color: #ffffff;
  border: 1px solid #dfede6;
  color: #16765f;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.icon-btn:hover {
  background-color: #eaf7f1;
  color: #237a61;
  border-color: #cce8da;
  transform: translateY(-3px);
}

.meta-info {
  border-top: 1px dashed #dfede6;
  padding-top: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.meta-row {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  font-size: 0.9rem;
}

.meta-row strong {
  color: #17443a;
  font-weight: 700;
  min-width: 90px;
  padding-top: 0.2rem;
}

.meta-text {
  color: #4a5d54;
  font-weight: 500;
  padding-top: 0.2rem;
}

.product-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag {
  background-color: #ffffff;
  border: 1px solid #cce8da;
  color: #237a61;
  font-size: 0.75rem;
  padding: 0.3rem 0.8rem;
  border-radius: 50px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.tag:hover {
  background-color: #237a61;
  color: #ffffff;
}

.product-tabs {
  margin-bottom: 6rem;
}

.tabs-navigation {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  justify-content: center;
}

.tab-link {
  background: transparent;
  border: none;
  font-size: 1rem;
  font-weight: 600;
  color: #637a70;
  cursor: pointer;
  padding: 0.8rem 2rem;
  border-radius: 50px;
  transition: all 0.3s ease;
  font-family: inherit;
}

.tab-link:hover {
  color: #17443a;
  background: #f4f8f5;
}

.tab-link.active {
  color: #ffffff;
  background: #17443a;
  box-shadow: 0 4px 15px rgba(23, 68, 58, 0.2);
}

.card-container {
  background: #ffffff;
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(23, 68, 58, 0.04);
  border: 1px solid #edf7f2;
}

.tab-heading {
  color: #17443a;
  font-size: 1.4rem;
  margin: 0 0 1.2rem 0;
  font-weight: 700;
}

.tab-text {
  color: #4a5d54;
  line-height: 1.8;
  margin: 0;
  font-size: 1rem;
}

.info-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-list li {
  display: flex;
  align-items: center;
  padding-bottom: 1rem;
  border-bottom: 1px dashed #dfede6;
}

.info-list li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.info-label {
  color: #17443a;
  font-weight: 700;
  min-width: 150px;
  font-size: 1rem;
}

.info-value {
  color: #4a5d54;
  font-size: 1rem;
}

.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.review-item {
  padding: 1.5rem;
  background: #f8fcfa;
  border-radius: 16px;
  border: 1px solid #dfede6;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.reviewer-avatar {
  width: 40px;
  height: 40px;
  background: #16765f;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.1rem;
}

.reviewer-details {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.user-login {
  color: #17443a;
  font-size: 1rem;
  font-weight: 700;
}

.review-date {
  font-size: 0.85rem;
  color: #637a70;
  margin-left: auto;
  font-weight: 500;
}

.review-comment {
  color: #4a5d54;
  line-height: 1.7;
  margin: 0;
  font-size: 1rem;
}

.add-review-section {
  background: #f4f8f5;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  border: 1px solid #dfede6;
}
.add-review-title {
  color: #17443a;
  font-size: 1.2rem;
  margin: 0 0 1rem 0;
}
.rating-select {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}
.stars-clickable {
  display: flex;
  gap: 4px;
  font-size: 1.5rem;
  cursor: pointer;
}
.star-btn {
  color: #dfede6;
  transition: color 0.2s;
}
.star-btn.filled, .star-btn:hover {
  color: #ffc416;
}
.review-textarea {
  width: 100%;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #dcdcdc;
  font-family: inherit;
  resize: vertical;
  outline: none;
}
.review-textarea:focus {
  border-color: #16765f;
}
.review-divider {
  border: none;
  border-top: 1px dashed #dfede6;
  margin: 2rem 0;
}
.login-prompt {
  color: #637a70;
  font-weight: 500;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.empty-state {
  text-align: center;
  padding: 3rem 2rem;
}

.empty-icon-wrap {
  width: 70px;
  height: 70px;
  background: #eaf7f1;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.2rem auto;
}

.empty-state i {
  font-size: 2.2rem;
  color: #237a61;
}

.empty-state h3 {
  color: #17443a;
  font-size: 1.2rem;
  margin: 0 0 0.5rem 0;
}

.empty-state p {
  color: #637a70;
  margin: 0;
  font-size: 0.95rem;
}

.section-header {
  margin-bottom: 2.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.section-title {
  color: #17443a;
  font-size: 1.8rem;
  font-weight: 800;
  margin: 0 0 0.5rem 0;
}

.title-underline {
  width: 50px;
  height: 4px;
  background: #237a61;
  border-radius: 2px;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 2rem;
}

.product-card {
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 8px 25px rgba(23, 68, 58, 0.03);
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid #edf7f2;
  padding: 1.2rem;
  gap: 1.2rem;
}

.product-card:hover {
  box-shadow: 0 12px 30px rgba(23, 68, 58, 0.08);
  transform: translateY(-4px);
  border-color: #cce8da;
}

.product-image-box {
  width: 100%;
  aspect-ratio: 2 / 3;
  background-color: #f4f8f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #dcdcdc;
  font-size: 3.5rem;
  overflow: hidden;
  transition: background-color 0.3s ease;
}

.product-card:hover .product-image-box {
  background-color: #eaf7f1;
  color: #cce8da;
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

.product-card-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
  justify-content: space-between;
}

.related-header {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.product-title-link {
  text-decoration: none;
  color: #17443a;
  font-size: 1.1rem;
  font-weight: 700;
  transition: color 0.2s ease;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
}

.product-title-link:hover {
  color: #237a61;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.small-price {
  font-size: 1.2rem;
  margin: 0;
  background: none;
  padding: 0;
}

.view-btn {
  width: 38px;
  height: 38px;
  background: #f4f8f5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #16765f;
  text-decoration: none;
  transition: all 0.3s ease;
}

.product-card:hover .view-btn {
  background: #16765f;
  color: #ffffff;
}

@media (max-width: 960px) {
  .product-main {
    flex-direction: column;
    align-items: center;
    gap: 3rem;
  }
  
  .title-and-stock {
    flex-direction: column;
    gap: 1rem;
  }
}

@media (max-width: 650px) {
  .product-page {
    padding: 6rem 0 8rem 0;
  }

  .tabs-navigation {
    justify-content: center;
    overflow-x: auto;
    white-space: nowrap;
    padding-bottom: 1rem;
  }

  .product-title {
    font-size: 1.8rem;
  }

  .card-container,
  .product-main {
    padding: 1.5rem;
    border-radius: 16px;
  }

  .review-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .review-date {
    margin-left: 0;
  }

  .main-image-placeholder {
    width: 100%;
    max-width: 280px;
    height: 420px;
  }
}
.product-main, .card-container, .product-card, .review-item, .add-review-section { border: 0; }
.product-main { box-shadow: 0 16px 44px rgba(23, 60, 48, 0.07); }
.price-box { border-bottom: 0; }
.current-price.discounted, .icon-btn .fa-solid.fa-heart { color: var(--store-primary); }
.icon-btn, .tag { border: 0; }
.icon-btn { background: var(--store-mint-soft); }
.tag { background: var(--store-mint); }
.meta-info { border-top: 0; }
.product-information { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(17rem, 0.85fr); gap: 1.5rem; margin-bottom: 5rem; }
.information-card { min-width: 0; padding: clamp(1.4rem, 3vw, 2.25rem); background: #fff; border: 0; border-radius: 1.25rem; box-shadow: 0 14px 36px rgba(23, 60, 48, 0.06); }
.section-kicker { margin: 0 0 0.45rem; color: var(--store-primary); font-size: 0.73rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; }
.information-title { margin: 0; color: var(--store-forest); font-size: clamp(1.25rem, 2vw, 1.6rem); }
.information-description { margin: 1rem 0 0; color: var(--store-text-muted); line-height: 1.8; white-space: pre-line; }
.product-specs { display: grid; gap: 0.55rem; margin: 1rem 0 0; }
.spec-row { display: grid; grid-template-columns: minmax(6rem, 0.6fr) minmax(0, 1fr); gap: 0.8rem; align-items: start; padding: 0.7rem 0.85rem; background: var(--store-mint-soft); border: 0; border-radius: 0.75rem; }
.spec-row dt { color: var(--store-text-muted); font-size: 0.87rem; font-weight: 700; }
.spec-row dd { min-width: 0; margin: 0; color: var(--store-forest); font-size: 0.9rem; font-weight: 700; overflow-wrap: anywhere; }
.spec-tags { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.spec-tags .tag { font-size: 0.72rem; }
.product-reviews { scroll-margin-top: 6rem; margin-bottom: 5rem; padding: clamp(1.4rem, 3vw, 2.25rem); background: #fff; border: 0; border-radius: 1.25rem; box-shadow: 0 14px 36px rgba(23, 60, 48, 0.06); }
.reviews-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
.review-summary { display: flex; align-items: center; flex-wrap: wrap; gap: 0.55rem; padding: 0.7rem 0.9rem; background: var(--store-mint-soft); border-radius: 999px; color: var(--store-text-muted); font-size: 0.85rem; }
.review-summary strong { color: var(--store-forest); }
.product-rating-summary { display: flex; align-items: center; flex-wrap: wrap; gap: 0.55rem; margin-bottom: 1.5rem; }
.rating-stars { position: relative; display: inline-block; color: #d9e5dd; letter-spacing: 0.08em; line-height: 1; white-space: nowrap; }
.rating-stars-track { display: block; color: #d9e5dd; }
.rating-stars-fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; color: #e5a93a; white-space: nowrap; }
.rating-value { color: var(--store-forest); font-size: 0.9rem; font-weight: 800; }
.rating-link { color: var(--store-primary); font-size: 0.85rem; font-weight: 700; text-decoration: none; }
.rating-link:hover { text-decoration: underline; }
.related-rating-stars { font-size: 0.88rem; }
.review-item { background: var(--store-mint-soft); }
.add-review-section { background: var(--store-mint-soft); }
.review-textarea { border: 0; background: #fff; }
.review-textarea:focus { border: 0; box-shadow: 0 0 0 3px rgba(20, 103, 79, 0.14); }
.star-btn { padding: 0.1rem; color: #d9e5dd; background: transparent; border: 0; font: inherit; font-size: 1.5rem; line-height: 1; cursor: pointer; }
.star-btn.filled, .star-btn:hover { color: #e5a93a; }
.stars-clickable { display: flex; gap: 0.15rem; }
.rating-select { align-items: center; }
.selected-rating, .review-rating-number { color: var(--store-forest); font-size: 0.85rem; font-weight: 800; }
.review-stars { align-items: center; }
.login-prompt { flex-wrap: wrap; padding: 1rem; background: var(--store-mint-soft); border-radius: 0.9rem; }
.login-prompt a { color: var(--store-primary); font-weight: 800; }
.review-submit { margin-top: 1rem; }
.empty-review-stars { display: flex; justify-content: center; gap: .22rem; color: #d9e5dd; }
.empty-review-stars span { color: #d9e5dd; font-family: "Segoe UI Symbol","Apple Symbols",sans-serif; font-size: 1.45rem; line-height: 1; }
@media (max-width: 800px) { .product-information { grid-template-columns: 1fr; } }
@media (max-width: 600px) { .reviews-heading { align-items: flex-start; flex-direction: column; } .review-summary { border-radius: 0.8rem; } .spec-row { grid-template-columns: 1fr; gap: 0.25rem; } }
.page-fade-enter-active, .page-fade-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.page-fade-enter-from { opacity: 0; transform: translateY(3px); }
.page-fade-leave-to { opacity: 0; transform: translateY(-3px); }
.status-message.loading { gap: 0.45rem; padding: 2.75rem 0; font-size: 0.92rem; }
.status-message.loading i { font-size: 0.82rem; }
.tabs-navigation { display: flex; justify-content: center; gap: 0.4rem; margin: 0 0 1rem; overflow-x: auto; scroll-margin-top: 5rem; }
.tab-link { flex: 0 0 auto; padding: 0.62rem 1rem; color: var(--store-text-muted); background: var(--store-mint-soft); border: 0; border-radius: 999px; font-size: 0.84rem; font-weight: 600; white-space: nowrap; cursor: pointer; }
.tab-link.active { color: #fff; background: var(--store-primary); }
.product-information { grid-template-columns: minmax(0, 1fr); margin-bottom: 5rem; }
.rating-stars { position: relative; display: block; width: 5em; height: 1em; flex: 0 0 5em; line-height: 1; vertical-align: middle; }
.rating-stars-track, .rating-stars-fill { position: absolute; inset: 0; display: flex; width: 100%; height: 100%; overflow: hidden; }
.rating-stars-track { color: #d9e5dd; }
.rating-stars-fill { color: #e5a93a; }
.rating-stars svg { display: block; flex: 0 0 1em; width: 1em; height: 1em; fill: currentColor; }
.review-stars .star { display: inline-grid; place-items: center; width: 1rem; height: 1rem; color: #d9e5dd; font-family: "Segoe UI Symbol","Apple Symbols",sans-serif; font-size: 1.05rem; line-height: 1; }
.review-stars .star.filled { color: #e5a93a; }
.review-stars .star svg, .star-btn svg { display: block; width: 100%; height: 100%; fill: currentColor; }
.star-btn { display: inline-grid; width: 1.5rem; height: 1.5rem; place-items: center; padding: 0.1rem; border: 0; background: transparent; cursor: pointer; }
.rating-link { padding: 0; color: var(--store-primary); background: transparent; border: 0; font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer; }
.rating-link:hover { text-decoration: underline; }
@media (max-width: 600px) { .tabs-navigation { gap: 0.28rem; } .tab-link { padding: 0.62rem 0.85rem; font-size: 0.84rem; } }
.rating-stars{position:relative;display:inline-flex;align-items:center;gap:.04em;width:auto;height:1em;flex:0 0 auto;line-height:1;white-space:nowrap}.rating-star{position:relative;display:inline-block;width:1em;height:1em;flex:0 0 1em;line-height:1}.rating-star-base,.rating-star-fill{position:absolute;inset:0;display:block;width:100%;height:100%;fill:currentColor}.rating-star-base{color:#d9e5dd}.rating-star-fill{color:#e5a93a;pointer-events:none}
.rating-stars{display:inline-flex;align-items:center;gap:.04em;width:auto;height:auto;flex:0 0 auto;line-height:1;white-space:nowrap;vertical-align:middle}.rating-star{position:relative;display:inline-grid;place-items:center;width:1.15em;height:1.15em;flex:0 0 1.15em;line-height:1;font-family:"Segoe UI Symbol","Apple Symbols",sans-serif;font-size:1em}.rating-star-base,.rating-star-fill{display:block;width:100%;height:100%;font-size:1.08em;line-height:1;text-align:center;white-space:nowrap}.rating-star-base{color:#d9e5dd}.rating-star-fill{position:absolute;inset:0;overflow:hidden;color:#e5a93a;pointer-events:none}
.tab-link { min-height: 2.75rem; padding: 0.72rem 1.25rem; font-size: 0.84rem; font-weight: 600; box-shadow: none !important; filter: none; text-shadow: none; }
.tab-link:hover, .tab-link.active, .tab-link:focus-visible { box-shadow: none !important; filter: none; text-shadow: none; }
.rating-stars { display: inline-flex !important; align-items: center; gap: .04em; width: auto !important; height: auto !important; flex: 0 0 auto; line-height: 1; white-space: nowrap; vertical-align: middle; }
.rating-star { position: relative; display: inline-grid !important; place-items: center; width: 1.08em !important; height: 1.08em !important; flex: 0 0 1.08em !important; line-height: 1; font-family: "Segoe UI Symbol", "Apple Symbols", sans-serif; font-size: 1em; }
.rating-star-base, .rating-star-fill { display: block; width: 100%; height: 100%; font-size: 1em; line-height: 1; text-align: center; white-space: nowrap; }
.rating-star-base { color: #d9e5dd; }
.rating-star-fill { position: absolute; inset: 0; overflow: hidden; color: #e5a93a; pointer-events: none; }
.availability-badge { min-height: 2.45rem; padding: .45rem .9rem; gap: .45rem; border: 0; border-radius: 999px; box-shadow: none; background: var(--store-mint-soft); color: var(--store-primary); font-size: .82rem; font-weight: 750; }
.stock-high { background: var(--store-mint); color: var(--store-primary); border: 0; }
.stock-medium { background: #f0f5e8; color: #55783c; border: 0; }
.stock-empty { background: #f7eeee; color: #995353; border: 0; }
</style>
