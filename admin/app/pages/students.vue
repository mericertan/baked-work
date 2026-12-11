<template>
  <main class="education-page">
    <header class="education-header">
      <h1>Öğrenciler</h1>
      <p class="education-muted">Öğrenci kaydı oluşturun ve öğrenci listesini görüntüleyin.</p>
    </header>

    <p v-if="errorMessage" class="education-alert error" role="alert">{{ errorMessage }}</p>
    <p v-if="successMessage" class="education-alert success" role="status">{{ successMessage }}</p>

    <section class="education-grid">
      <form class="education-card education-form" @submit.prevent="createStudent">
        <h2>Öğrenci oluştur</h2>
        <label class="education-field">Ad soyad
          <input v-model.trim="name" required maxlength="120" autocomplete="name" />
        </label>
        <button class="education-button" :disabled="busy">{{ busy ? "Kaydediliyor…" : "Öğrenci ekle" }}</button>
      </form>

      <section class="education-card">
        <div class="education-row"><h2>Öğrenci listesi</h2><span class="education-count">{{ students.length }} kayıt</span></div>
        <p v-if="!students.length" class="education-muted">Henüz öğrenci kaydı yok.</p>
        <ul v-else class="education-list">
          <li v-for="(student, index) in students" :key="student.id" class="education-list-item education-row">
            <span><span class="education-muted">{{ index + 1 }}.</span> {{ student.name }}</span>
            <span class="education-count">{{ student.id }}</span>
          </li>
        </ul>
      </section>
    </section>
  </main>
</template>

<script setup lang="ts">
import type { Student } from "../composables/useEducationApi";

const api = useEducationApi();
const students = ref<Student[]>([]);
const name = ref("");
const busy = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function load() { students.value = await api.getStudents(); }
async function createStudent() {
  busy.value = true; errorMessage.value = ""; successMessage.value = "";
  try {
    await api.createStudent({ name: name.value });
    name.value = "";
    await load(); successMessage.value = "Öğrenci oluşturuldu.";
  } catch (error: any) {
    errorMessage.value = error?.data?.detail || error?.data?.error || error?.message || "Öğrenci oluşturulamadı.";
  } finally { busy.value = false; }
}
onMounted(async () => {
  try { await load(); }
  catch (error: any) { errorMessage.value = error?.data?.detail || error?.message || "Öğrenciler yüklenemedi."; }
});
</script>
