<script setup>
import { ref, reactive } from 'vue'
import { db, addSubject, updateSubject, deleteSubject } from '@/store/db.js'
import UiModal from '@/components/UiModal.vue'

const showModal = ref(false)
const editingId = ref(null)
const error = ref('')
const form = reactive({ name: '', code: '' })

function classCount(subjectId) {
  return db.classes.filter((c) => c.subjectId === subjectId).length
}

function openCreate() {
  editingId.value = null
  error.value = ''
  Object.assign(form, { name: '', code: '' })
  showModal.value = true
}
function openEdit(s) {
  editingId.value = s.id
  error.value = ''
  Object.assign(form, { name: s.name, code: s.code })
  showModal.value = true
}
function save() {
  if (!form.name || !form.code) {
    error.value = 'Subject name and code are required.'
    return
  }
  if (editingId.value) updateSubject(editingId.value, { ...form })
  else addSubject({ ...form })
  showModal.value = false
}
function remove(s) {
  if (confirm(`Delete subject "${s.name}"? Classes using it will also be removed.`)) {
    deleteSubject(s.id)
  }
}
</script>

<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 mb-1">Subjects</h1>
        <p class="text-muted mb-0">Create and manage subjects</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">+ Create Subject</button>
    </div>

    <div class="card">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Classes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in db.subjects" :key="s.id">
              <td><strong>{{ s.code }}</strong></td>
              <td>{{ s.name }}</td>
              <td>{{ classCount(s.id) }}</td>
              <td>
                <div class="d-flex gap-2">
                  <button class="btn btn-outline-secondary btn-sm" @click="openEdit(s)">Edit</button>
                  <button class="btn btn-outline-danger btn-sm" @click="remove(s)">Delete</button>
                </div>
              </td>
            </tr>
            <tr v-if="!db.subjects.length">
              <td colspan="4" class="text-center text-muted py-4">No subjects yet. Click “Create Subject”.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <UiModal :show="showModal" :title="editingId ? 'Edit Subject' : 'Create Subject'" @close="showModal = false">
      <form @submit.prevent="save">
        <div class="row g-3">
          <div class="col-md-6 mb-3">
            <label class="form-label">Subject code</label>
            <input v-model="form.code" class="form-control" placeholder="e.g. MATH101" />
          </div>
          <div class="col-md-6 mb-3">
            <label class="form-label">Subject name</label>
            <input v-model="form.name" class="form-control" placeholder="e.g. Mathematics" />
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
