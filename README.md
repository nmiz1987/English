# האותיות שלי באנגלית

אתר תרגול לעשר אותיות: a, b, d, g, n, e, t, i, p, h.

- **ריאקט + Vite**, קוד ב־`src/`. שלושת המשחקים ב־`src/games/`.
- **Neon**: הטבלאות ב־`schema.sql`, הגישה אליהן ב־`api/progress.ts` (פונקציה ב־Vercel). צריך משתנה סביבה `DATABASE_URL`.
- **מילים**: `src/words.json`. לכל מילה יש תמונה ב־`public/img` והקלטה ב־`public/audio`.
- **זיהוי כתב יד**: `src/strokes.ts`.

```
npm install
npm run dev      # בלי מסד נתונים: ההתקדמות נשמרת בדפדפן בלבד
npm test
npm run build
```

התמונות מתוך המצגת של המורה, ושאר האיורים מ־Fluent Emoji של Microsoft (MIT). ההקלטות נוצרו עם Kokoro (Apache 2.0).
