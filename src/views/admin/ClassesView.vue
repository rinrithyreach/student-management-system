<script setup>
import { ref, reactive, computed } from 'vue'
import { db, addClass, updateClass, deleteClass, subjectName, userName } from '@/store/db.js'
import UiModal from '@/components/UiModal.vue'

const showModal = ref(false)
const editingId = ref(null)
const error = ref('')
const form = reactive({ name: '', subjectId: '', teacherId: '', studentIds: [] })

const teachers = computed(() => db.users.filter((u) => u.role === 'teacher'))
const students = computed(() => db.users.filter((u) => u.role === 'student'))

function openCreate() {
  editingId.value = null
  error.value = ''
  Object.assign(form, {
    name: '',
    subjectId: db.subjects[0]?.id ?? '',
    teacherId: teachers.value[0]?.id ?? '',
    studentIds: [],
  })
  showModal.value = true
}
function openEdit(c) {
  editingId.value = c.id
  error.value = ''
  Object.assign(form, {
    name: c.name,
    subjectId: c.subjectId,
    teacherId: c.teacherId,
    studentIds: [...c.studentIds],
  })
  showModal.value = true
}
function toggleStudent(id) {
  const i = form.studentIds.indexOf(id)
  if (i === -1) form.studentIds.push(id)
  else form.studentIds.splice(i, 1)
}
function save() {
  if (!form.name || !form.subjectId || !form.teacherId) {
    error.value = 'Name, subject and teacher are required.'
    return
  }
  if (editingId.value) updateClass(editingId.value, { ...form, studentIds: [...form.studentIds] })
  else addClass({ ...form, studentIds: [...form.studentIds] })
  showModal.value = false
}
function remove(c) {
  if (confirm(`Delete class "${c.name}"? Its scores will also be removed.`)) deleteClass(c.id)
}
</script>

<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Classes</h1>
        <p class="text-muted mb-0">Create classes and assign a teacher &amp; students</p>
      </div>
      <button class="btn btn-primary" @click="openCreate" :disabled="!db.subjects.length || !teachers.length">
        + Create Class
      </button>
    </div>

    <div v-if="!db.subjects.length || !teachers.length" class="alert alert-warning">
      You need at least one subject and one teacher before creating a class.
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Class</th>
              <th>Subject</th>
              <th>Teacher</th>
              <th>Students</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in db.classes" :key="c.id">
              <td><strong>{{ c.name }}</strong></td>
              <td>{{ subjectName(c.subjectId) }}</td>
              <td>{{ c.teacherId ? userName(c.teacherId) : '—' }}</td>
              <td><span class="badge text-bg-secondary">{{ c.studentIds.length }}</span></td>
              <td>
                <div class="d-flex gap-2">
                  <button class="btn btn-outline-secondary btn-sm" @click="openEdit(c)">Edit</button>
                  <button class="btn btn-outline-danger btn-sm" @click="remove(c)">Delete</button>
                </div>
              </td>
            </tr>
            <tr v-if="!db.classes.length">
              <td colspan="5" class="text-center text-muted py-4">No classes yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <UiModal :show="showModal" :title="editingId ? 'Edit Class' : 'Create Class'" @close="showModal = false">
      <form @submit.prevent="save">
        <div class="mb-3">
          <label class="form-label">Class name</label>
          <input v-model="form.name" class="form-control" placeholder="e.g. Math - Grade 10A" />
        </div>
        <div class="row g-3">
          <div class="col-md-6 mb-3">
            <label class="form-label">Subject</label>
            <select v-model="form.subjectId" class="form-select">
              <option v-for="s in db.subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
          <div class="col-md-6 mb-3">
            <label class="form-label">Teacher</label>
            <select v-model="form.teacherId" class="form-select">
              <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>
          </div>
        </div>
        <div class="mb-3">
          <label class="form-label">Enrol students</label>
          <div class="border rounded p-2" style="max-height: 180px; overflow-y: auto">
            <div v-for="s in students" :key="s.id" class="form-check">
              <input
                class="form-check-input"
                type="checkbox"
                :id="'st-' + s.id"
                :checked="form.studentIds.includes(s.id)"
                @change="toggleStudent(s.id)"
              />
              <label class="form-check-label" :for="'st-' + s.id">{{ s.name }}</label>
            </div>
            <p v-if="!students.length" class="text-muted mb-0">No students exist yet.</p>
          </div>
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
