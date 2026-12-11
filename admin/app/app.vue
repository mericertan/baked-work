<template>
  <NuxtLayout>
    <header class="education-nav-shell">
      <NuxtLink class="education-brand" to="/" aria-label="Eğitim Yönetimi ana sayfa">
        <span class="education-brand-mark">E</span>
        <span>Eğitim Yönetimi</span>
      </NuxtLink>
      <nav class="education-nav" aria-label="Ana menü">
        <NuxtLink to="/" exact-active-class="is-active">Genel Bakış</NuxtLink>
        <NuxtLink to="/classes" active-class="is-active">Sınıflar</NuxtLink>
        <NuxtLink to="/teachers" active-class="is-active">Öğretmenler</NuxtLink>
        <NuxtLink to="/students" active-class="is-active">Öğrenciler</NuxtLink>
        <NuxtLink to="/assignments" active-class="is-active">Eşleştirmeler</NuxtLink>
      </nav>
    </header>
    <NuxtPage />
  </NuxtLayout>
</template>
