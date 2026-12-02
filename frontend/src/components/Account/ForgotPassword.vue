<script setup>
import { ref } from "vue"
import { useAlerts } from "@/components/alerts/useAlerts.js"
import api from "@/services/axios.js"

const { showAlert } = useAlerts()

const emailData = ref("")
const isLoading = ref(false)

const handleForgotPassword = async () => {
  if (!emailData.value) {
    showAlert({
      type: "error",
      message: "Please enter your email address.",
      position: "top-right",
    })
    return
  }

  isLoading.value = true
  try {
    const payload = {
      email: emailData.value,
    }

    await api.post("account/forgot-password", payload)

    showAlert({
      type: "info",
      message: "If an account with this email exists, further instructions have been sent.",
      position: "top-right",
      duration: 10000,
    })
    emailData.value = ""
  } catch (error) {
    console.error("Password reset error:", error)
    showAlert({
      type: "info",
      message: "If an account with this email exists, further instructions have been sent.",
      position: "top-right",
      duration: 10000,
    })
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <div class="auth-layout container">
      <div class="form-card">
        <h2 class="form-title">Forgot Password</h2>
        <p class="form-subtitle">
          Enter your email address to receive a password reset link.
        </p>

        <div class="input-wrapper">
          <input
            type="email"
            class="custom-input"
            placeholder="Email Address"
            v-model="emailData"
            @keyup.enter="handleForgotPassword"
          />
        </div>

        <button
          @click="handleForgotPassword"
          class="primary-btn"
          :disabled="isLoading"
        >
          <span v-if="!isLoading">Send Reset Link</span>
          <span v-else class="loading-content">
            <span class="spinner"></span>
            Sending...
          </span>
        </button>

        <p class="register-text">
          Remembered your password?
          <router-link to="/login" class="text-link strong-link">
            Login here
          </router-link>
        </p>
      </div>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  font-family: "Nunito Sans", sans-serif;
  background-color: #f8fcfa;
  color: #150e24;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.container {
  width: 100%;
  max-width: 1280px;
}

.auth-layout {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.form-card {
  background: #ffffff;
  padding: 3.5rem;
  border-radius: 20px;
  box-shadow: 0 12px 32px rgba(23, 68, 58, 0.06);
  border: 1px solid rgba(223, 237, 230, 0.8);
  width: 100%;
  max-width: 480px;
  text-align: center;
}

.form-title {
  color: #17443a;
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  letter-spacing: -0.5px;
}

.form-subtitle {
  color: #637a70;
  font-size: 0.95rem;
  margin-bottom: 2.5rem;
}

.input-wrapper {
  margin-bottom: 1.2rem;
}

.custom-input {
  width: 100%;
  padding: 1rem 1.2rem;
  background-color: #fafafc;
  border: 1px solid #e1e1e8;
  border-radius: 8px;
  outline: none;
  font-family: inherit;
  color: #150e24;
  font-weight: 500;
  font-size: 0.95rem;
  transition: all 0.3s ease;
}

.custom-input::placeholder {
  color: #a0a4c0;
  font-weight: 400;
}

.custom-input:focus {
  background-color: #ffffff;
  border-color: #16765f;
  box-shadow: 0 0 0 4px rgba(22, 118, 95, 0.1);
}

.text-link {
  color: #637a70;
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.2s ease;
}

.text-link:hover {
  color: #16765f;
}

.primary-btn {
  background-color: #16765f;
  color: #ffffff;
  border: none;
  width: 100%;
  padding: 1.1rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.primary-btn:hover:not(:disabled) {
  background-color: #115943;
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(17, 89, 67, 0.2);
}

.primary-btn:disabled {
  background-color: #a0a4c0;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.loading-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #ffffff;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.register-text {
  margin-top: 2.5rem;
  color: #4a5d54;
  font-size: 0.95rem;
}

.strong-link {
  color: #16765f;
  font-weight: 600;
}

.strong-link:hover {
  color: #115943;
}

@media (max-width: 650px) {
  .auth-page {
    padding: 1rem;
  }

  .form-card {
    padding: 2.5rem 1.5rem;
  }
}
</style>