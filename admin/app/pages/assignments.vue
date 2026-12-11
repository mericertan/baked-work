<template>
  <main class="education-page">
    <header class="education-header">
      <h1>Sınıf eşleştirmeleri</h1>
      <p class="education-muted">Her sınıfa bir öğretmen ve en fazla beş öğrenci atayın.</p>
    </header>

    <p v-if="errorMessage" class="education-alert error" role="alert">{{ errorMessage }}</p>
    <p v-if="successMessage" class="education-alert success" role="status">{{ successMessage }}</p>
    <p v-if="!classes.length" class="education-card education-muted">Önce Sınıflar sayfasından bir sınıf oluşturun.</p>

    <section class="education-grid">
      <article v-for="classroom in classes" :key="classroom.id" class="education-card">
        <div class="education-row">
          <h2>{{ classroom.name }}</h2>
          <span class="education-count">{{ classroom.students.length }}/5 öğrenci</span>
        </div>

        <form class="education-form" @submit.prevent="assignTeacher(classroom.id)">
          <label class="education-field">Öğretmen
            <select v-model="teacherSelections[classroom.id]" class="education-select" required>
              <option value="" disabled>Öğretmen seçin</option>
              <option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id">{{ teacher.name }}{{ teacher.subject ? ` · ${teacher.subject}` : "" }}</option>
            </select>
          </label>
          <button class="education-button" :disabled="busy || !teachers.length">Öğretmen ata</button>
        </form>
        <p v-if="!teachers.length" class="education-muted">Atama yapabilmek için önce öğretmen oluşturun.</p>

        <form class="education-form" style="margin-top: 1.25rem" @submit.prevent="assignStudent(classroom.id)">
          <label class="education-field">Öğrenci
            <select v-model="studentSelections[classroom.id]" class="education-select" required :disabled="classroom.students.length >= 5">
              <option value="" disabled>Öğrenci seçin</option>
              <option v-for="student in availableStudents(classroom)" :key="student.id" :value="student.id">{{ student.name }}</option>
            </select>
          </label>
          <button class="education-button" :disabled="busy || classroom.students.length >= 5 || !availableStudents(classroom).length">Öğrenci ekle</button>
        </form>
        <p v-if="classroom.students.length >= 5" class="education-muted">Bu sınıf beş öğrenciye ulaştı.</p>
        <p v-else-if="!availableStudents(classroom).length" class="education-muted">Atanabilecek öğrenci yok; önce Öğrenciler sayfasından kayıt ekleyin.</p>

        <div class="education-list">
          <div class="education-list-item">
            <strong>Atanan öğretmen</strong>
            <div class="education-muted">{{ classroom.teacher?.name || "Henüz öğretmen atanmadı" }}</div>
          </div>
          <div class="education-list-item">
            <strong>Atanan öğrenciler</strong>
            <p v-if="!classroom.students.length" class="education-muted">Henüz öğrenci atanmadı.</p>
            <ul v-else class="education-list">
              <li v-for="student in classroom.students" :key="student.id" class="education-row">
                <span>{{ student.name }}</span>
                <button class="education-button danger" :disabled="busy" @click="unassignStudent(classroom.id, student.id)">Çıkar</button>
              </li>
            </ul>
          </div>
        </div>
      </article>
    </section>
  </main>
</template>

<script setup lang="ts">
import type { Classroom, Student, Teacher } from "../composables/useEducationApi";

const api = useEducationApi();
const classes = ref<Classroom[]>([]);
const teachers = ref<Teacher[]>([]);
const students = ref<Student[]>([]);
const teacherSelections = reactive<Record<string, string>>({});
const studentSelections = reactive<Record<string, string>>({});
const busy = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

async function load() {
  const [classResult, teacherResult, studentResult] = await Promise.all([
    api.getClasses(), api.getTeachers(), api.getStudents()
  ]);
  classes.value = classResult;
  teachers.value = teacherResult;
  students.value = studentResult;
}

async function perform(action: () => Promise<unknown>, message: string) {
  busy.value = true; errorMessage.value = ""; successMessage.value = "";
  try { await action(); await load(); successMessage.value = message; }
  catch (error: any) { errorMessage.value = error?.data?.detail || error?.data?.error || error?.message || "İşlem başarısız oldu."; }
  finally { busy.value = false; }
}

function availableStudents(classroom: Classroom) {
  const assigned = new Set(classroom.studentIds);
  return students.value.filter(student => !assigned.has(student.id));
}
async function assignTeacher(classId: string) {
  const teacherId = teacherSelections[classId];
  if (!teacherId) return;
  await perform(() => api.assignTeacher({ classId, teacherId }), "Öğretmen sınıfa atandı.");
  teacherSelections[classId] = "";
}
async function assignStudent(classId: string) {
  const studentId = studentSelections[classId];
  if (!studentId) return;
  await perform(() => api.assignStudent({ classId, studentId }), "Öğrenci sınıfa eklendi.");
  studentSelections[classId] = "";
}
async function unassignStudent(classId: string, studentId: string) {
  await perform(() => api.unassignStudent({ classId, studentId }), "Öğrenci sınıftan çıkarıldı.");
}

onMounted(async () => {
  try { await load(); }
  catch (error: any) { errorMessage.value = error?.data?.detail || error?.message || "Eşleştirme verileri yüklenemedi."; }
});
</script>
