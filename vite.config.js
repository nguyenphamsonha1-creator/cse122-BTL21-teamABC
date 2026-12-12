import { defineConfig } from "vite";
import { resolve } from "path";

// https://vite.dev/config/
const page = (file) => resolve(import.meta.dirname, file)

export default defineConfig({

  devtools: {
    apply: "serve",
  },
  build: {
    rolldownOptions: {
      input: {
        index: page("index.html"),
        login: page("login.html"),
        forgot_password: page("forgot-password.html"),
        student_dashboard: page("student-dashboard.html"),
        student_problem_list: page("student-problem-list.html"),
        visitor_topic_feedback: page("visitor-topic-feedback.html"),
        visitor_problem_overview: page("visitor-problem-overview.html"),
        student_codespace: page("student-code-editor.html"),
        student_test_result: page("student-test-result.html"),
        student_code_explain: page("student-code-explain.html"),
        // TODO: student_program_quiz: page("student-program-quiz.html"),
        teacher_problem_manage: page("teacher-problem-manage.html"),
        teacher_dashboard: page("teacher-dashboard.html"),
        teacher_test_case_build: page("teacher-test-case-build.html"),
        teacher_grading: page("teacher-grading.html"),
        teacher_analysis: page("teacher-analysis.html"),
        admin_user_management: page("admin-user-management.html"),
        admin_problem_config: page("admin-problem-config.html"),
        admin_dashboard: page("admin-dashboard.html"),
        profile: page("profile.html"),
        register: page("register.html"),
        settings: page("settings.html"),
        notifications: page("notifications.html"),
        visitor_problem_statements: page("visitor-problem-statements.html"),
        not_found: page("404.html"),
        access_denied: page("403.html"),
      },
    },
  },
});
