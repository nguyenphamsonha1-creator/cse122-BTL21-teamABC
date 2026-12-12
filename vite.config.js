import { defineConfig } from "vite";
import { resolve } from "path";

// https://vite.dev/config/
function page (file)
{
  resolve(import.meta.dirname, file)
}

export default defineConfig({

  devtools: {
    apply: "serve",
  },
  build: {
    rollupOptions: {
      input: {
        index: page("index.html"),
        login: page("login.html"),
        student_dashboard: page("student-dashboard.html"),
        student_announcements: page("student-announcements.html"),
        student_announcement_detail: page("student-announcement-detail.html"),
        student_assignments: page("student-assignments.html"),
        student_exercise: page("student-exercise.html"),
        student_classes: page("student-classes.html"),
        student_class_about: page("student-class-about.html"),
        student_lesson: page("student-lesson.html"),
        student_codespace: page("student-codespace.html"),
        student_profile: page("student-profile.html"),
        student_settings: page("student-settings.html"),
        student_guide: page("student-guide.html"),
        not_found: page("404.html"),
      },
    },
  },
});
