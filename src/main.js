import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { startMocking } from './mocks/browser.js';
import './legacy/main.js';

// MSW chỉ bổ sung API giả; giao diện không phụ thuộc vào việc service worker đã sẵn sàng.
startMocking().catch((error) => {
  console.warn('[Codeskill] MSW không khởi động được, dùng dữ liệu LocalStorage.', error);
});
