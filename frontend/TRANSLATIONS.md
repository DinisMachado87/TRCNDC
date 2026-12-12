# Translations (i18n)

The frontend uses [react-i18next](https://react.i18next.com/). Every piece of text the user sees must come from a translation file.

**Don't hardcode strings in components.** Put them in the JSON files instead.

## Where things live

```
src/i18n/
├── index.ts          # i18next setup
└── locales/
    ├── en.json       # English (source of truth + fallback)
    ├── pt.json       # Portuguese
    └── fr.json       # French
```

## Adding a string

1. Add the key to `en.json`, grouped by feature or page:

   ```json
   {
     "profile": {
       "title": "My profile",
       "edit": "Edit"
     }
   }
   ```

2. Add the same key to `pt.json` and `fr.json`. If you don't know the translation, run the `sync-translations` skill in Claude Code, or ask the team. Missing keys fall back to English.

3. Use it in your component:

   ```tsx
   import { useTranslation } from 'react-i18next';

   export default function Profile() {
     const { t } = useTranslation();
     return <h1>{t('profile.title')}</h1>;
   }
   ```

## Do / Don't

```tsx
// ❌ Don't
<button>Log in</button>

// ✅ Do
<button>{t('auth.login')}</button>
```

## Tips

- Keep the same key structure in all locale files.
- Use nested keys with a namespace per feature (`auth.*`, `home.*`, `window.*`).
- Variables: `"welcome": "Hello, {{name}}"` → `t('welcome', { name: user.username })`.
- To switch language: `i18n.changeLanguage('pt')`. The choice is saved in `localStorage`.
