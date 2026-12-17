/** Central map of backend endpoints (paths are relative to the /api prefix). */
export const API_ENDPOINTS = {
  auth: {
    register: '/register',
    login: '/login',
    logout: '/logout',
    currentUser: '/user',
    allUsers: '/allusers',
  },
  users: {
    profile: (userId: number) => `/user/${userId}/profile`,
    tasks: (userId: number) => `/user/${userId}/tasks`,
  },
  tasks: {
    list: '/tasks',
    detail: (taskId: number) => `/tasks/${taskId}`,
    ordered: '/tasks/ordered',
    all: '/tasks/all',
    owner: (taskId: number) => `/tasks/${taskId}/user`,
    categories: (taskId: number) => `/tasks/${taskId}/categories`,
    category: (taskId: number, categoryId: number) => `/tasks/${taskId}/categories/${categoryId}`,
    favorite: (taskId: number) => `/tasks/${taskId}/favorite`,
    favorites: '/tasks/favorites',
  },
  categories: {
    list: '/categories',
    tasks: (categoryId: number) => `/categories/${categoryId}/tasks`,
  },
  profile: {
    create: '/profile',
    image: '/profile/image',
    detail: (userId: number) => `/profile/${userId}`,
    update: (userId: number) => `/profile/${userId}`,
  },
} as const;
