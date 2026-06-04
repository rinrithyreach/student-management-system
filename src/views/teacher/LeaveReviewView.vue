<script setup>
import { ref, computed } from 'vue'
import { db, reviewLeaveRequest, userName, findClass } from '@/store/db.js'
import { currentUser } from '@/store/auth.js'

const statusBadge = { pending: 'text-bg-warning', approved: 'text-bg-success', rejected: 'text-bg-danger' }
const statusFilter = ref('all')

const myClassIds = computed(() =>
  db.classes.filter((c) => c.teacherId === currentUser.value?.id).map((c) => c.id),
)

// A teacher sees requests from students in their classes, plus general
// (no specific class) requests.
const visible = computed(() =>
  db.leaveRequests
    .filter((l) => l.classId === null || myClassIds.value.includes(l.classId))
    .filter((l) => statusFilter.value === 'all' || l.status === statusFilter.value)
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt),
)

function decide(lr, status) {
  const note =
    status === 'rejected'
      ? prompt('Optional note to the student (reason for rejection):', '') ?? ''
      : ''
  reviewLeaveRequest(lr.id, { status, reviewedBy: currentUser.value.id, reviewNote: note })
}

function className(id) {
  return id ? findClass(id)?.name ?? '—' : 'General'
}
</script>

<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Leave Requests</h1>
        <p class="text-muted mb-0">Review and approve student leave requests</p>
      </div>
      <select v-model="statusFilter" class="form-select w-auto">
        <option value="all">All</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>
    </div>

    <div class="d-flex flex-column gap-3">
      <div v-for="lr in visible" :key="lr.id" class="card">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <strong>{{ userName(lr.studentId) }}</strong>
              <span class="text-muted"> · {{ className(lr.classId) }}</span>
            </div>
            <span class="badge text-capitalize" :class="statusBadge[lr.status]">{{ lr.status }}</span>
          </div>
          <p class="mt-2 mb-1">{{ lr.reason }}</p>
          <p class="text-muted mb-0">📅 {{ lr.fromDate }} → {{ lr.toDate }}</p>
          <p v-if="lr.reviewNote" class="text-muted mb-0 mt-1">Note: {{ lr.reviewNote }}</p>

          <div v-if="lr.status === 'pending'" class="d-flex gap-2 mt-3">
            <button class="btn btn-success btn-sm" @click="decide(lr, 'approved')">Approve</button>
            <button class="btn btn-danger btn-sm" @click="decide(lr, 'rejected')">Reject</button>
          </div>
          <p v-else class="text-muted small mt-2 mb-0">
            Reviewed by {{ lr.reviewedBy ? userName(lr.reviewedBy) : 'you' }}
          </p>
        </div>
      </div>

      <div v-if="!visible.length" class="card">
        <div class="card-body text-center text-muted py-4">No leave requests to show.</div>
      </div>
    </div>
  </div>
</template>
