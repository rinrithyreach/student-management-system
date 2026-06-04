<script setup>
import { computed } from 'vue'
import { scoresForStudent, findClass, subjectName, userName, gradeFor } from '@/store/db.js'
import { currentUser } from '@/store/auth.js'

const rows = computed(() =>
  scoresForStudent(currentUser.value?.id)
    .map((s) => {
      const cls = findClass(s.classId)
      return {
        id: s.id,
        className: cls?.name ?? '—',
        subject: cls ? subjectName(cls.subjectId) : '—',
        teacher: cls?.teacherId ? userName(cls.teacherId) : '—',
        term: s.term,
        score: s.score,
      }
    })
    .sort((a, b) => a.className.localeCompare(b.className) || a.term.localeCompare(b.term)),
)
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 mb-1">My Scores</h1>
      <p class="text-muted mb-0">Grades entered by your teachers</p>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr><th>Class</th><th>Subject</th><th>Teacher</th><th>Term</th><th>Score</th><th>Grade</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in rows" :key="r.id">
              <td><strong>{{ r.className }}</strong></td>
              <td>{{ r.subject }}</td>
              <td>{{ r.teacher }}</td>
              <td>{{ r.term }}</td>
              <td>{{ r.score }}</td>
              <td><span class="badge text-bg-primary">{{ gradeFor(r.score) }}</span></td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="6" class="text-center text-muted py-4">No scores yet. Your teachers haven’t entered grades.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
