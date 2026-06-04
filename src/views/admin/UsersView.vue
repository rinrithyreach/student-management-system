<script setup>
import { ref, reactive, computed } from 'vue'
import { db, addUser, updateUser, deleteUser } from '@/store/db.js'
import UiModal from '@/components/UiModal.vue'

const roleBadge = { admin: 'text-bg-primary', teacher: 'text-bg-info', student: 'text-bg-success' }

const filter = ref('all')
const showModal = ref(false)
const editingId = ref(null)
const error = ref('')

const form = reactive({ name: '', email: '', password: '', role: 'student' })

const filtered = computed(() =>
  filter.value === 'all' ? db.users : db.users.filter((u) => u.role === filter.value),
)

function openCreate() {
  editingId.value = null
  error.value = ''
  Object.assign(form, { name: '', email: '', password: '', role: 'student' })
  showModal.value = true
}

function openEdit(u) {
  editingId.value = u.id
  error.value = ''
  Object.assign(form, { name: u.name, email: u.email, password: u.password, role: u.role })
  showModal.value = true
}

function save() {
  error.value = ''
  if (!form.name || !form.email || !form.password) {
    error.value = 'Please fill in name, email and password.'
    return
  }
  try {
    if (editingId.value) updateUser(editingId.value, { ...form })
    else addUser({ ...form })
    showModal.value = false
  } catch (e) {
    error.value = e.message
  }
}

function remove(u) {
  if (u.role === 'admin') {
    alert('The admin account cannot be deleted.')
    return
  }
  if (confirm(`Delete ${u.name}? This also removes their scores, enrolments and leave requests.`)) {
    deleteUser(u.id)
  }
}
</script>

<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Users</h1>
        <p class="text-muted mb-0">Manage admins, teachers and students</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">+ Add User</button>
    </div>

    <div class="d-flex align-items-center gap-2 mb-3">
      <label class="form-label mb-0">Filter:</label>
      <select v-model="filter" class="form-select w-auto">
        <option value="all">All</option>
        <option value="admin">Admins</option>
        <option value="teacher">Teachers</option>
        <option value="student">Students</option>
      </select>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Password</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in filtered" :key="u.id">
              <td>{{ u.name }}</td>
              <td>{{ u.email }}</td>
              <td><span class="badge text-capitalize" :class="roleBadge[u.role]">{{ u.role }}</span></td>
              <td class="text-muted">{{ u.password }}</td>
              <td>
                <div class="d-flex gap-2">
                  <button class="btn btn-outline-secondary btn-sm" @click="openEdit(u)">Edit</button>
                  <button class="btn btn-outline-danger btn-sm" @click="remove(u)">Delete</button>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length">
              <td colspan="5" class="text-center text-muted py-4">No users found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <UiModal :show="showModal" :title="editingId ? 'Edit User' : 'Add User'" @close="showModal = false">
      <form @submit.prevent="save">
        <div class="mb-3">
          <label class="form-label">Full name</label>
          <input v-model="form.name" class="form-control" placeholder="e.g. Jane Doe" />
        </div>
        <div class="row g-3">
          <div class="col-md-6 mb-3">
            <label class="form-label">Email</label>
            <input v-model="form.email" type="email" class="form-control" placeholder="jane@sms.edu" />
          </div>
          <div class="col-md-6 mb-3">
            <label class="form-label">Password</label>
            <input v-model="form.password" class="form-control" placeholder="password" />
          </div>
        </div>
        <div class="mb-3">
          <label class="form-label">Role</label>
          <select v-model="form.role" class="form-select">
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
          </select>
        </div>
        <div v-if="error" class="alert alert-danger py-2 px-3">{{ error }}</div>
        <div class="d-flex gap-2">
          <button class="btn btn-primary" type="submit">Save</button>
          <button class="btn btn-outline-secondary" type="button" @click="showModal = false">Cancel</button>
        </div>
      </form>
    </UiModal>
  </div>
</template>
