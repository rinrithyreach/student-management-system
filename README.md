# Student Management System (SMS)

A complete role-based Student Management System built with **Vue 3 + Vite + Vue Router**.
It implements the flow from the project diagram:

```
Admin / Teacher / Student  ──►  Student Management System
                                        │
                                Create Subject & Class (Admin)
                                        │
                      ┌─────────────────┴─────────────────┐
                  Score (Teacher)              Leave Request (Student → Teacher)
```

All data is stored in the browser's **localStorage**, so the app is fully functional
with no backend or database to set up. Clear your browser's site data to reset it.

## Features by role

| Role        | Can do |
|-------------|--------|
| **Admin**   | Manage users (teachers/students), create & edit **Subjects**, create **Classes** and assign a teacher + enrol students. |
| **Teacher** | See assigned classes, **enter scores** per student/term (auto letter grade), **review leave requests** (approve/reject with a note). |
| **Student** | View enrolled classes & **scores**, **submit leave requests** and track their status. |

## Demo accounts

| Role    | Email              | Password     |
|---------|--------------------|--------------|
| Admin   | `admin@sms.edu`    | `admin123`   |
| Teacher | `teacher@sms.edu`  | `teacher123` |
| Student | `student@sms.edu`  | `student123` |

Use the **Quick demo login** buttons on the sign-in page to log in with one click.

## Project setup

```sh
npm install     # install dependencies
npm run dev     # start dev server at http://localhost:5173
npm run build   # production build into /dist
npm run preview # preview the production build
```

## Project structure

```
src/
  store/
    db.js          # reactive "database" + CRUD, persisted to localStorage
    auth.js        # login / logout / current user
  components/
    AppLayout.vue  # sidebar shell for logged-in pages
    UiModal.vue    # reusable modal dialog
  router/index.js  # routes + role-based navigation guards
  views/
    LoginView.vue
    admin/    AdminDashboard, UsersView, SubjectsView, ClassesView
    teacher/  TeacherDashboard, ScoresView, LeaveReviewView
    student/  StudentDashboard, MyScoresView, LeaveRequestView
```
