/*
 * ملف إعداد منصات «بوابة الغد»
 * ------------------------------------------------------------
 * هذا هو المكان الوحيد لتحديث أسماء المنصات وأوصافها وروابطها.
 * - name:   اسم البطاقة المعتمد.
 * - desc:   العبارة التعريفية.
 * - url:    رابط المنصة. اتركيه فارغًا "" لتظهر البطاقة بحالة «قريبًا».
 * - cta:    نص زر البطاقة (اختياري، الافتراضي «انتقل إلى المنصة»).
 * - icon:   اسم الرمز من: growth | spark | trophy | plan | visit | folder | school
 * ترتيب العناصر هنا هو ترتيب ظهور البطاقات في الصفحة.
 */
window.PORTAL_PLATFORMS = [
  {
    id: "performance",
    name: "منصة الأداء والنمو المهني",
    desc: "نوثّق الممارسة، ونقدّر الإنجاز، ونوجّه النمو المهني.",
    url: "https://banat-alghad-teacher-performance.ingeniouswaffle.chatgpt.site",
    icon: "growth"
  },
  {
    id: "mawhiba-portal",
    name: "بوابة موهبة",
    desc: "نكتشف الإمكانات، ونفتح مسارات الرعاية والإثراء.",
    url: "https://iii7amira-a11y.github.io/mawhiba-site/community.html",
    icon: "spark"
  },
  {
    id: "mawhiba-space",
    name: "مساحة الموهوبات",
    desc: "تتدرّب الموهبة، وتتقدّم، وتصنع إنجازها.",
    url: "https://mawhiba-participants-hub.ingeniouswaffle.chatgpt.site",
    icon: "trophy"
  },
  {
    id: "operational-plan",
    name: "الخطة التشغيلية",
    desc: "نترجم الرؤية إلى أولويات وبرامج ومبادرات واضحة.",
    url: "https://banat-alghad.github.io/evaluation/",
    icon: "plan"
  },
  {
    id: "plan-follow-up",
    name: "آلية متابعة تنفيذ الخطة التشغيلية",
    desc: "نتابع تنفيذ البرامج، ونرصد التقدّم نحو الأهداف.",
    url: "https://banat-alghad.github.io/plan/",
    icon: "visit"
  },
  {
    id: "teacher-portfolios",
    name: "ملفات إنجاز المعلمات",
    desc: "نستعرض ممارسات معلماتنا وشواهد عملهن في مكان واحد.",
    url: "https://banat-alghad.github.io/portfolios/",
    icon: "folder"
  },
  {
    id: "school-site",
    name: "موقع المدرسة الرسمي",
    desc: "نافذة على هويتنا التعليمية وبيئتنا وخدماتنا.",
    url: "https://sites.google.com/view/m-rawaa/الصفحة-الرئيسية",
    cta: "زيارة موقع المدرسة",
    icon: "school"
  }
];
