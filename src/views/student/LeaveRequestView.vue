<script setup>
import { ref, reactive, computed } from 'vue'
import { db, addLeaveRequest, findClass, userName } from '@/store/db.js'
import { currentUser } from '@/store/auth.js'

const statusBadge = { pending: 'text-bg-warning', approved: 'text-bg-success', rejected: 'text-bg-danger' }

const myId = computed(() => currentUser.value?.id)
const myClasses = computed(() => db.classes.filter((c) => c.studentIds.includes(myId.value)))

const form = reactive({ classId: '', reason: '', fromDate: '', toDate: '' })
const error = ref('')
const success = ref(false)

const myRequests = computed(() =>
  db.leaveRequests
    .filter((l) => l.studentId === myId.value)
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt),
)

function submit() {
  error.value = ''
  success.value = false
  if (!form.reason || !form.fromDate || !form.toDate) {
    error.value = 'Please provide a reason and both dates.'
    return
  }
  if (form.toDate < form.fromDate) {
    error.value = 'The “to” date cannot be before the “from” date.'
    return
  }
  addLeaveRequest({
    studentId: myId.value,
    classId: form.classId || null,
    reason: form.reason,
    fromDate: form.fromDate,
    toDate: form.toDate,
  })
  Object.assign(form, { classId: '', reason: '', fromDate: '', toDate: '' })
  success.value = true
  setTimeout(() => (success.value = false), 2200)
}

function className(id) {
  return id ? findClass(id)?.name ?? '—' : 'General'
}
</script>

<template>
  <div>
    <div class="mb-4">
      <h1 class="h3 mb-1">Leave Request</h1>
      <p class="text-muted mb-0">Submit a request and track its status</p>
    </div>

    <div class="row g-3">
      <div class="col-lg-6">
        <div class="card">
          <div class="card-body">
            <h2 class="h5 mb-3">New request</h2>
            <form @submit.prevent="submit">
              <div class="mb-3">
                <label class="form-label">Class (optional)</label>
                <select v-model="form.classId" class="form-select">
                  <option value="">General / all classes</option>
                  <option v-for="c in myClasses" :key="c.id" :value="c.id">{{ c.name }}</option>
                </select>
              </div>
              <div class="row g-3">
                <div class="col-6 mb-3">
                  <label class="form-label">From</label>
                  <input v-model="form.fromDate" type="date" class="form-control" />
                </div>
                <div class="col-6 mb-3">
                  <label class="form-label">To</label>
                  <input v-model="form.toDate" type="date" class="form-control" />
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Reason</label>
                <textarea v-model="form.reason" rows="3" class="form-control" placeholder="Briefly describe your reason"></textarea>
              </div>
              <div v-if="error" class="alert alert-danger py-2 px-3">{{ error }}</div>
              <div v-if="success" class="alert alert-success py-2 px-3">Request submitted ✓</div>
              <button class="btn btn-primary" type="submit">Submit request</button>
            </form>
          </div>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="card">
          <div class="card-body">
            <h2 class="h5 mb-3">My requests</h2>
            <div class="d-flex flex-column gap-3">
              <div v-for="lr in myRequests" :key="lr.id" class="border rounded p-3">
                <div class="d-flex justify-content-between align-items-center">
                  <strong>{{ className(lr.classId) }}</strong>
                  <span class="badge text-capitalize" :class="statusBadge[lr.status]">{{ lr.status }}</span>
                </div>
                <p class="mt-2 mb-1">{{ lr.reason }}</p>
                <p class="text-muted small mb-0">📅 {{ lr.fromDate }} → {{ lr.toDate }}</p>
                <p v-if="lr.reviewNote" class="text-muted small mb-0 mt-1">Teacher note: {{ lr.reviewNote }}</p>
                <p v-if="lr.status !== 'pending' && lr.reviewedBy" class="text-muted small mb-0 mt-1">
                  Reviewed by {{ userName(lr.reviewedBy) }}
                </p>
              </div>
              <div v-if="!myRequests.length" class="text-center text-muted py-4">
                You haven’t submitted any requests yet.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
