<template>
  <main class="education-page">
    <header class="education-header">
      <h1>Eğitim Yönetimi</h1>
      <p class="education-muted">Sınıfları, öğretmenleri ve öğrencileri tek yerden yönetin.</p>
    </header>

    <p v-if="errorMessage" class="education-alert error" role="alert">{{ errorMessage }}</p>

    <section class="education-grid">
      <NuxtLink to="/classes" class="education-card education-dashboard-link">
        <div class="education-dashboard-icon">🏫</div>
        <h2>Sınıflar</h2>
        <p class="education-muted">Sınıfları görüntüleyin ve yeni sınıf oluşturun.</p>
        <strong>{{ counts.classes }} sınıf</strong>
      </NuxtLink>

      <NuxtLink to="/teachers" class="education-card education-dashboard-link">
        <div class="education-dashboard-icon">👩‍🏫</div>
        <h2>Öğretmenler</h2>
        <p class="education-muted">Öğretmen kayıtlarını yönetin.</p>
        <strong>{{ counts.teachers }} öğretmen</strong>
      </NuxtLink>

      <NuxtLink to="/students" class="education-card education-dashboard-link">
        <div class="education-dashboard-icon">🎓</div>
        <h2>Öğrenciler</h2>
        <p class="education-muted">Öğrenci kayıtlarını yönetin.</p>
        <strong>{{ counts.students }} öğrenci</strong>
      </NuxtLink>

      <NuxtLink to="/assignments" class="education-card education-dashboard-link">
        <div class="education-dashboard-icon">🔗</div>
        <h2>Sınıf eşleştirmeleri</h2>
        <p class="education-muted">Öğretmenleri ve öğrencileri sınıflara atayın.</p>
        <strong>Eşleştirmeleri aç →</strong>
      </NuxtLink>
    </section>
  </main>
</template>

<script setup lang="ts">
const api = useEducationApi();
const counts = reactive({ classes: 0, teachers: 0, students: 0 });
const errorMessage = ref("");

onMounted(async () => {
  try {
    const [classes, teachers, students] = await Promise.all([
      api.getClasses(), api.getTeachers(), api.getStudents()
    ]);
    counts.classes = classes.length;
    counts.teachers = teachers.length;
    counts.students = students.length;
  } catch (error: any) {
    errorMessage.value = error?.data?.detail || error?.message || "Özet bilgiler yüklenemedi.";
  }
});
</script>

<style scoped>
.education-dashboard-link {
  color: inherit;
  text-decoration: none;
  transition: border-color .15s ease, transform .15s ease;
}
.education-dashboard-link:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
}
.education-dashboard-link h2 { margin: .25rem 0 .5rem; }
.education-dashboard-link p { min-height: 2.75rem; }
.education-dashboard-icon { margin-bottom: .75rem; font-size: 1.75rem; }
.education-dashboard-link strong { color: #93c5fd; }
</style>
