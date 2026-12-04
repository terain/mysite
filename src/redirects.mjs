// Редиректы сайта: старый адрес → новый. Использует astro.config.mjs (сами перенаправления)
// и дерево ссылок на /backend/device (показывает их под страницей, на которую они ведут).
export const redirects = {
  // Старый адрес схемы сервера — теперь раздел «Бэкенд».
  '/server': '/backend',
  '/yt_project/ai-reality': '/yt_project/ai-plays',
  '/yt_project/100h/production/3d-printing': '/yt_project/100h/production/tools',
};
