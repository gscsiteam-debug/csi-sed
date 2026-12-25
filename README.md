# СЕД ГС «ЦСІ»: запуск
1. Supabase: SQL Editor → виконати `supabase/schema.sql`. Authentication: вимкнути самостійну реєстрацію, додати користувачів.
2. Зробити себе адміністратором: `update profiles set role='admin', name='Ім’я ПРІЗВИЩЕ' where id=(select id from auth.users where email='ваша@пошта');`
3. У `www/config.js` вписати URL та anon key (service key сюди не вписувати).
4. GitHub: приватний репозиторій. Secrets: SUPABASE_URL, SUPABASE_SERVICE_KEY, MAIL_USER, MAIL_PASS (пароль для зовнішніх програм ukr.net, IMAP увімкнений).
5. Supabase → Edge Functions: створити функцію `admin` з `supabase/functions/admin/index.ts`.
6. Actions → build: завантажити windows (.exe) та android (.apk).
