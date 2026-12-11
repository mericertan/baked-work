<template>
  <main class="education-page">
    <header class="education-header">
      <h1>Öğretmenler</h1>
      <p class="education-muted">Öğretmen kaydı oluşturun ve mevcut öğretmenleri görüntüleyin.</p>
    </header>

    <p v-if="errorMessage" class="education-alert error" role="alert">{{ errorMessage }}</p>
    <p v-if="successMessage" class="education-alert success" role="status">{{ successMessage }}</p>

    <section class="education-grid">
      <form class="education-card education-form" @submit.prevent="createTeacher">
        <h2>Öğretmen oluştur</h2>
        <label class="education-field">Ad soyad
          <input v-model.trim="form.name" required maxlength="120" autocomplete="name" />
        </label>
        <label class="education-field">Branş
          <input v-model.trim="form.subject" maxlength="80" placeholder="Matematik" />
        </label>
        <button class="education-button" :disabled="busy">{{ busy ? "Kaydediliyor…" : "Öğretmen ekle" }}</button>
      </form>

      <section class="education-card">
        <div class="education-row"><h2>Öğretmen listesi</h2><span class="education-count">{{ teachers.length }} kayıt</span></div>
        <p v-if="!teachers.length" class="education-muted">Henüz öğretmen kaydı yok.</p>
        <ul v-else class="education-list">
          <li v-for="teacher in teachers" :key="teacher.id" class="education-list-item">
            <strong>{{ teacher.name }}</strong>
            <div class="education-muted">{{ teacher.subject || "Branş belirtilmemiş" }}</div>
          </li>
        </ul>
      </section>
    </section>
  </main>
</template>

<script setup lang="ts">
import type { Teacher } from "../composables/useEducationApi";

const api = useEducationApi();
const teachers = ref<Teacher[]>([]);
const form = reactive({ name: "", subject: "" });
const busy = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function load() { teachers.value = await api.getTeachers(); }
async function createTeacher() {
  busy.value = true; errorMessage.value = ""; successMessage.value = "";
  try {
    await api.createTeacher({ name: form.name, subject: form.subject || null });
    form.name = ""; form.subject = "";
    await load(); successMessage.value = "Öğretmen oluşturuldu.";
  } catch (error: any) {
    errorMessage.value = error?.data?.detail || error?.data?.error || error?.message || "Öğretmen oluşturulamadı.";
  } finally { busy.value = false; }
}
onMounted(async () => {
  try { await load(); }
  catch (error: any) { errorMessage.value = error?.data?.detail || error?.message || "Öğretmenler yüklenemedi."; }
});
</script>
