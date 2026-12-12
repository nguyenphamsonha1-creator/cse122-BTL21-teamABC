# Codeskill project

## tech stack:

- **Build**: Vite

- **Backend**: mock api via JSON-Server

- **Database**: LocalStorage + db.json

- **Style**: Bootstrap css, components, script and icons

- **JS**: Vanilla JS

- **Email verification**: Gmail

- **Code checking**: Cs50's check50, docs: https://cs50.readthedocs.io/projects/check50/en/latest/

## Project structure:

```
my-project/
├── index.html                  # landing / redirect
├── login.html
├── logout.html
├── student-dashboard.html
├── teacher-dashboard.html
├── admin-dashboard.html
├── student-code-editor.html
├── visitor-problem-overview.html
|   ...
├── 404.html
├── static/
│   └── js/student-dashboard.js ...
│   └── css/style.css
├── src/
│   ├── api/
│   │   ├── client.js           # fetch wrapper, attaches token
│   │   ├── auth.js
│   │   └── ...
│   ├── mocks/
│   │   ├── browser.js
│   │   ├── handlers.js
│   │   └── ...
│   ├── components/             # JS functions returning HTML/DOM
│   │   ├── navbar.js
│   │   ├── itemCard.js
│   │   ├── spinner.js
│   │   └── ...
│   ├── lib/
│   │   ├── auth.js             # getToken(), requireAuth(), logout()
│   │   ├── schemas.js          # Zod schemas
│   │   └── ...
│   └──
├── vite.config.js
└── package.json
```

## Pages design:

Read files in 'docs/'

## Conventions:

### git:

Git commit convention: \<type\>\[optional scopt\]: \<description\>

Naming thing: use English

Description: Vietnamese

In each pull request: Closes #<issue number>
