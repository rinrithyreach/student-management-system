<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { db, setScore, subjectName, userName, gradeFor } from '@/store/db.js'
import { currentUser } from '@/store/auth.js'

const myClasses = computed(() => db.classes.filter((c) => c.teacherId === currentUser.value?.id))
const selectedClassId = ref(myClasses.value[0]?.id ?? '')
const term = ref('Term 1')
const terms = ['Term 1', 'Term 2', 'Term 3', 'Final']
const saved = ref(false)

const selectedClass = computed(() => db.classes.find((c) => c.id === selectedClassId.value) ?? null)

// Local editable map of studentId -> score for the chosen class + term.
const draft = reactive({})

function loadDraft() {
  Object.keys(draft).forEach((k) => delete draft[k])
  if (!selectedClass.value) return
  selectedClass.value.studentIds.forEach((sid) => {
    const existing = db.scores.find(
      (s) => s.classId === selectedClassId.value && s.studentId === sid && s.term === term.value,
    )
    draft[sid] = existing ? existing.score : ''
  })
}

watch([selectedClassId, term], loadDraft, { immediate: true })

function saveAll() {
  if (!selectedClass.value) return
  selectedClass.value.studentIds.forEach((sid) => {
    const val = draft[sid]
    if (val === '' || val === null || val === undefined) return
    const num = Math.max(0, Math.min(100, Number(val)))
    setScore({ classId: selectedClassId.value, studentId: sid, term: term.value, score: num })
  })
  saved.value = true
  setTimeout(() => (saved.value = false), 1800)
}
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 mb-1">Enter Scores</h1>
      <p class="text-muted mb-0">Record grades for students in your classes</p>
    </div>

    <div v-if="!myClasses.length" class="card">
      <div class="card-body text-center text-muted py-4">
        You have no classes assigned. Ask the admin to assign you to a class.
      </div>
    </div>

    <template v-else>
      <div class="card mb-3">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">Class</label>
              <select v-model="selectedClassId" class="form-select">
                <option v-for="c in myClasses" :key="c.id" :value="c.id">
                  {{ c.name }} — {{ subjectName(c.subjectId) }}
                </option>
              </select>
            </div>
            <div class="col-md-6">
              <label class="form-label">Term</label>
              <select v-model="term" class="form-select">
                <option v-for="t in terms" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="h5 mb-0">{{ selectedClass?.name }} — {{ term }}</h2>
            <span v-if="saved" class="badge text-bg-success">Saved ✓</span>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr><th>Student</th><th style="width: 180px">Score (0–100)</th><th>Grade</th></tr>
              </thead>
              <tbody>
                <tr v-for="sid in selectedClass.studentIds" :key="sid">
                  <td>{{ userName(sid) }}</td>
                  <td>
                    <input v-model="draft[sid]" type="number" min="0" max="100" class="form-control" placeholder="—" />
                  </td>
                  <td><span class="badge text-bg-secondary">{{ gradeFor(draft[sid]) }}</span></td>
                </tr>
                <tr v-if="!selectedClass.studentIds.length">
                  <td colspan="3" class="text-center text-muted py-4">No students enrolled in this class.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="mt-3">
            <button class="btn btn-primary" @click="saveAll" :disabled="!selectedClass.studentIds.length">
              Save scores
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
