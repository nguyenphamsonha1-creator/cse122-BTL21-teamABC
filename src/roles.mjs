// Định nghĩa 4 role của website giảng dạy.
// guest = khách (chưa đăng nhập), được xem nội dung công khai.
export const ROLES = {
  guest: {
    label: 'Khách',
    level: 0,
    permissions: ['course:read'],
  },
  student: {
    label: 'Học sinh',
    level: 1,
    permissions: [
      'course:read',
      'course:enroll',
      'me:read',
      'me:update',
      'submission:create',
      'submission:read:own',
    ],
  },
  teacher: {
    label: 'Giảng viên',
    level: 2,
    permissions: [
      'course:read',
      'course:enroll',
      'me:read',
      'me:update',
      'course:create',
      'course:update:own',
      'course:delete:own',
      'student:read:own',
      'submission:create',
      'submission:read:own',
      'submission:read:all',
    ],
  },
  admin: {
    label: 'Quản trị viên',
    level: 3,
    permissions: ['*'],
  },
};

export const ACCOUNT_ROLES = ['student', 'teacher', 'admin'];
export const ASSIGNABLE_ROLES = ['student', 'teacher', 'admin'];

export function roleOf(user) {
  return user?.role && ROLES[user.role] ? user.role : 'guest';
}

export function roleLabel(user) {
  return ROLES[roleOf(user)].label;
}

export function can(user, permission) {
  const permissions = ROLES[roleOf(user)].permissions;
  return permissions.includes('*') || permissions.includes(permission);
}

export function hasRole(user, ...roles) {
  return roles.includes(roleOf(user));
}

export function atLeast(user, role) {
  return ROLES[roleOf(user)].level >= ROLES[role].level;
}
