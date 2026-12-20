import { http, HttpResponse } from 'msw';
import db from '../../db.json';

export const handlers = [
  http.get('/api/auth/csrf', () => {
    return HttpResponse.json({ csrfToken: 'codeskill-demo-csrf' });
  }),

  http.get('/api/courses', () => {
    return HttpResponse.json({ courses: db.courses });
  }),

  http.get('/api/courses/:id', ({ params }) => {
    const course = db.courses.find((item) => String(item.id) === String(params.id));
    if (!course) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ course });
  }),

  http.get('/api/users', () => {
    return HttpResponse.json({ users: db.users });
  }),

  http.get('/api/topic-feedback', () => {
    return HttpResponse.json({ feedback: db.topicFeedback });
  }),

  http.post('/api/topic-feedback', async ({ request }) => {
    const body = await request.json().catch(() => ({}));
    const item = {
      id: `fb-${Date.now()}`,
      topicName: String(body.topicName || body.topic || '').trim(),
      description: String(body.description || '').trim(),
      authorName: String(body.authorName || 'Người dùng demo'),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.topicFeedback.unshift(item);
    return HttpResponse.json({ ok: true, feedback: item }, { status: 201 });
  }),
];
