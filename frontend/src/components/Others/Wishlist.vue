<script setup>
import { ref, onMounted } from 'vue';
import api from '@/services/axios.js';
import { handleErrors } from '../../../errors/ErrorHandler.js';
import ErrorCard from '../../../errors/ErrorCard.vue';
import { useAlerts } from '@/components/alerts/useAlerts.js';
import { addToCart } from '@/components/Cart/cartLogic.js';

const wishlistItems = ref([]);
const isLoading = ref(true);
const fetchError = ref(null);
const { showAlert } = useAlerts();

const fetchWishlist = async () => {
  isLoading.value = true;
  fetchError.value = null;
  try {
    const response = await api.get('users/wishlist');
    wishlistItems.value = response.data;
  } catch (error) {
    handleErrors(error, fetchError);
  } finally {
    isLoading.value = false;
  }
};

const removeFromWishlist = async (productId) => {
  fetchError.value = null;
  try {
    await api.delete(`users/wishlist/${productId}`);
    wishlistItems.value = wishlistItems.value.filter(item => item.productId !== productId);
    
    showAlert({
      type: 'success',
      message: 'Usunięto grę z ulubionych.',
      position: 'top-right',
    });
    
  } catch (error) {
    handleErrors(error, fetchError);
    showAlert({
      type: 'error',
      message: fetchError.value?.message || 'Nie udało się usunąć gry z ulubionych.',
      position: 'top-right',
    });
    }
};
const handleAdd = async (product) => {
  addToCart(product, showAlert)
}
onMounted(() => {
  fetchWishlist();
});
</script>

<template>
  <div class="page-wrapper">
    <div class="header-banner">
      <div class="container">
        <h1 class="header-title">Ulubione</h1>
        <p class="breadcrumbs">
          Home
          <span class="dot-separator">•</span>
          <span class="active-page">Ulubione</span>
        </p>
      </div>
    </div>

    <div class="container main-content">
      <Transition name="page-fade" mode="out-in">
        <div v-if="isLoading" class="status-message loading" key="loading">
          <i class="fa-solid fa-spinner fa-spin"></i> Ładowanie ulubionych…
        </div>

        <ErrorCard
          v-else-if="fetchError"
          :message="fetchError.message"
          @retry="fetchWishlist"
          key="error"
        />

        <div class="wishlist-items-grid" v-else-if="wishlistItems.length > 0" key="content">
          <div class="product-card" v-for="item in wishlistItems" :key="item.productId">
            <div class="product-image-box">
              <router-link :to="`/products/${item.productId}`" class="image-link">
                <img :src="item.zdjecie" alt="Product Image" v-if="item.zdjecie" class="product-image" />
                <i class="fa-regular fa-image" v-else></i>
              </router-link>
            </div>
            
            <div class="product-card-info">
              <div class="product-header">
                <h3 class="product-title">
                  <router-link :to="`/products/${item.productId}`" class="product-title-link">{{ item.nazwaProduktu }}</router-link>
                </h3>
                <span class="product-author">
                  Projektant
                  <strong>
                    {{ item.autorImie }} {{ item.autorNazwisko }}
                  </strong>
                </span>
              </div>

              <div class="card-footer">
                <p class="current-price">
                  {{ item.cena?.toFixed(2) ?? '0.00' }} <small>PLN</small>
                </p>
                <div class="action-buttons">
                  <button class="cart-btn" v-on:click="handleAdd(item)" title="Dodaj do koszyka">
                    <i class="fa-solid fa-cart-shopping"></i>
                  </button>
                  <button class="remove-btn" title="Usuń z ulubionych" @click="removeFromWishlist(item.productId)">
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="empty-state" v-else key="empty">
          <div class="empty-icon-wrap">
            <i class="fa-regular fa-heart"></i>
          </div>
          <h3>Nie masz jeszcze ulubionych gier</h3>
          <p>Dodaj gry do ulubionych, aby łatwo do nich wrócić.</p>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
@import url("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css");

.page-wrapper {
  font-family: inherit;
  background-color: #f8fcfa;
  color: #150e24;
  min-height: 100vh;
  padding-bottom: 8rem;
}

.header-banner {
  background-color: #edf8f2;
  padding: 3.5rem 0;
  width: 100%;
  margin-bottom: 3.5rem;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 2rem;
}

.header-title {
  color: #17443a;
  font-size: 2.2rem;
  font-weight: 800;
  margin: 0 0 0.5rem 0;
  letter-spacing: -0.5px;
}

.breadcrumbs {
  color: #637a70;
  font-size: 1.05rem;
  font-weight: 500;
  margin: 0;
}

.dot-separator {
  margin: 0 0.6rem;
  color: #dcdcdc;
}

.active-page {
  color: #14674f;
  font-weight: 600;
}

.main-content {
  display: flex;
  flex-direction: column;
  align-items: center;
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

.wishlist-items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 2rem;
  width: 100%;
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
  aspect-ratio: 5 / 7;
  background-color: #f4f8f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #dcdcdc;
  font-size: 3.5rem;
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

.product-card-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
  justify-content: space-between;
}

.product-header {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.product-title {
  color: #17443a;
  font-size: 1.2rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-title-link {
  text-decoration: none;
  color: inherit;
  transition: color 0.2s ease;
}

.product-title-link:hover {
  color: #237a61;
}

.product-author {
  color: #637a70;
  font-size: 0.9rem;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px dashed #dfede6;
}

.current-price {
  color: #17443a;
  font-size: 1.4rem;
  font-weight: 800;
  margin: 0;
}

.current-price small {
  font-size: 0.9rem;
  font-weight: 600;
  color: #637a70;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.cart-btn,
.remove-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.cart-btn {
  background: #16765f;
  color: #ffffff;
}

.cart-btn:hover {
  background: #115943;
  transform: scale(1.05);
}

.remove-btn {
  background: #fff0f0;
  color: #e53935;
  border: 1px solid #ffe5e5;
}

.remove-btn:hover {
  background: #e53935;
  color: #ffffff;
  border-color: #e53935;
  transform: scale(1.05);
}

.empty-state {
  text-align: center;
  padding: 5rem 2rem;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #edf7f2;
  box-shadow: 0 8px 25px rgba(23, 68, 58, 0.02);
  width: 100%;
  max-width: 800px;
}

.empty-icon-wrap {
  width: 80px;
  height: 80px;
  background: #eaf7f1;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem auto;
}

.empty-state i {
  font-size: 2.5rem;
  color: #237a61;
}

.empty-state h3 {
  color: #17443a;
  font-size: 1.5rem;
  margin: 0 0 0.8rem 0;
}

.empty-state p {
  color: #637a70;
  margin: 0;
  font-size: 1rem;
}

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

@media (max-width: 768px) {
  .wishlist-items-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
}

@media (max-width: 600px) {
  .header-title {
    font-size: 1.8rem;
  }

  .container {
    padding: 0 1rem;
  }
}

@media (max-width: 480px) {
  .wishlist-items-grid {
    grid-template-columns: 1fr;
  }
}
.product-card, .product-image-box, .cart-btn, .remove-btn { border: 0; }
.active-page { color: var(--store-primary); }
.page-fade-enter-active, .page-fade-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.page-fade-enter-from { opacity: 0; transform: translateY(3px); }
.page-fade-leave-to { opacity: 0; transform: translateY(-3px); }
.status-message.loading { gap: 0.45rem; padding: 2.75rem 0; font-size: 0.92rem; }
.status-message.loading i { font-size: 0.82rem; }
</style>
