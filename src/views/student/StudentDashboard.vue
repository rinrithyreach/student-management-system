<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { db, scoresForStudent, gradeFor, userName } from '@/store/db.js'
import { currentUser } from '@/store/auth.js'

const myId = computed(() => currentUser.value?.id)
const myClasses = computed(() => db.classes.filter((c) => c.studentIds.includes(myId.value)))
const myScores = computed(() => scoresForStudent(myId.value))

const average = computed(() => {
  if (!myScores.value.length) return null
  const sum = myScores.value.reduce((a, s) => a + Number(s.score), 0)
  return Math.round(sum / myScores.value.length)
})

const myLeave = computed(() => db.leaveRequests.filter((l) => l.studentId === myId.value))
const pendingLeave = computed(() => myLeave.value.filter((l) => l.status === 'pending').length)
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 mb-1">Hi, {{ currentUser?.name }}</h1>
      <p class="text-muted mb-0">Your academic overview</p>
    </div>

    <div class="row g-3">
      <div class="col-6 col-lg-4">
        <div class="card h-100"><div class="card-body"><div class="stat-val">{{ myClasses.length }}</div><div class="stat-label">Enrolled Classes</div></div></div>
      </div>
      <div class="col-6 col-lg-4">
        <div class="card h-100"><div class="card-body">
          <div class="stat-val">{{ average === null ? '—' : average }}</div>
          <div class="stat-label">Average {{ average === null ? '' : '(' + gradeFor(average) + ')' }}</div>
        </div></div>
      </div>
      <div class="col-6 col-lg-4">
        <RouterLink to="/student/leave" class="card h-100 text-decoration-none text-body">
          <div class="card-body"><div class="stat-val">{{ pendingLeave }}</div><div class="stat-label">Pending Leave</div></div>
        </RouterLink>
      </div>
    </div>

    <div class="card mt-4">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h2 class="h5 mb-0">My classes</h2>
          <RouterLink class="btn btn-outline-primary btn-sm" to="/student/scores">View all scores</RouterLink>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light"><tr><th>Class</th><th>Teacher</th></tr></thead>
            <tbody>
              <tr v-for="c in myClasses" :key="c.id">
                <td><strong>{{ c.name }}</strong></td>
                <td>{{ c.teacherId ? userName(c.teacherId) : '—' }}</td>
              </tr>
              <tr v-if="!myClasses.length"><td colspan="2" class="text-center text-muted py-4">You are not enrolled in any class yet.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
