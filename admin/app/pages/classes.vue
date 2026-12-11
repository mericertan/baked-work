<template>
  <main class="education-page">
    <header class="education-header">
      <h1>Sınıflar</h1>
      <p class="education-muted">Sınıf oluşturun, atanan öğretmeni ve öğrencileri görüntüleyin.</p>
    </header>

    <p v-if="errorMessage" class="education-alert error" role="alert">{{ errorMessage }}</p>
    <p v-if="successMessage" class="education-alert success" role="status">{{ successMessage }}</p>

    <section class="education-grid">
      <form class="education-card education-form" @submit.prevent="createClass">
        <h2>Sınıf oluştur</h2>
        <label class="education-field">Sınıf adı
          <input v-model.trim="form.name" required maxlength="80" placeholder="6-A" />
        </label>
        <label class="education-field">Sınıf seviyesi
          <input v-model.number="form.grade" type="number" min="1" max="12" required />
        </label>
        <button class="education-button" :disabled="busy">{{ busy ? "Kaydediliyor…" : "Sınıf ekle" }}</button>
      </form>

      <section class="education-card">
        <div class="education-row"><h2>Sınıf listesi</h2><span class="education-count">{{ classes.length }} kayıt</span></div>
        <p v-if="!classes.length" class="education-muted">Henüz sınıf kaydı yok.</p>
        <ul v-else class="education-list">
          <li v-for="classroom in classes" :key="classroom.id" class="education-list-item">
            <div class="education-row">
              <strong>{{ classroom.name }}</strong>
              <span class="education-count">Seviye {{ classroom.grade }}</span>
            </div>
            <p class="education-muted">Öğretmen: {{ classroom.teacher?.name || "Atanmamış" }}</p>
            <p class="education-muted">Öğrenci: {{ classroom.students.length }}/5</p>
            <ul v-if="classroom.students.length" class="education-list">
              <li v-for="student in classroom.students" :key="student.id">{{ student.name }}</li>
            </ul>
          </li>
        </ul>
      </section>
    </section>
  </main>
</template>

<script setup lang="ts">
import type { Classroom } from "../composables/useEducationApi";

const api = useEducationApi();
const classes = ref<Classroom[]>([]);
const form = reactive({ name: "", grade: 1 });
const busy = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function load() { classes.value = await api.getClasses(); }
async function createClass() {
  busy.value = true; errorMessage.value = ""; successMessage.value = "";
  try {
    await api.createClass({ name: form.name, grade: form.grade });
    form.name = ""; form.grade = 1;
    await load(); successMessage.value = "Sınıf oluşturuldu.";
  } catch (error: any) {
    errorMessage.value = error?.data?.detail || error?.data?.error || error?.message || "Sınıf oluşturulamadı.";
  } finally { busy.value = false; }
}
onMounted(async () => {
  try { await load(); }
  catch (error: any) { errorMessage.value = error?.data?.detail || error?.message || "Sınıflar yüklenemedi."; }
});
</script>
