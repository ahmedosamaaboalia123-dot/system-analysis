# رحّال / Rahaal: واجهة نموذجية (بدون قاعدة بيانات)
Vite + React 18 + TypeScript. `npm install && npm run dev`. النظام يبدأ فارغاً بدون أي بيانات.
- `src/modules/*`: كود الموديولات فقط (ما يأخذه مطور الباك إند).
- `src/shell`: الشريط الجانبي والهيدر. كل الموديولات وأيقوناتها وموديولاتها الفرعية في `src/shell/modules.ts`.
- `src/icons`: مجموعة الأيقونات في ملف واحد.
- `src/design-system`: صفحة نظام التصميم (مرجع فقط، منفصلة عن الموديولات). `#/design-system`.
- `src/test-data`: بيانات الاختبار فقط، تُحمَّل من صفحة نظام التصميم.
- `src/data/store.tsx` يُستبدل بنداءات API. الـ stories في `docs/USER_STORIES.md`.
