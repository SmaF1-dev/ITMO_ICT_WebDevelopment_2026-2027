# Практическая работа 4.3. Настройка CORS

Django добавляет CORS-заголовки, чтобы страницы Vite на `http://localhost:5173` и `http://127.0.0.1:5173` могли обращаться к API агентства (`/api/`) и маршрутам Djoser (`/auth/`).

## Запуск в PowerShell

Откройте PowerShell в корне репозитория. При первом запуске проверьте настройки PostgreSQL по [инструкции ЛР3](../../laboratory_work_3/README.md#быстрый-запуск-powershell-windows). Для команд ниже используйте Python 3.13.

```powershell
cd students/K3340/Lyutyi_Nikita/laboratory_work_3
py -3.13 -m venv venv
$python = '.\venv\Scripts\python.exe'
& $python -m pip install -r requirements.txt
docker compose up -d --wait postgres
& $python manage.py migrate
& $python manage.py runserver 127.0.0.1:8000
```

Для проверки ниже достаточно запущенного Django и второго терминала. `curl.exe` воспроизводит запросы, которые при работе Vue отправит браузер.

## Проверка preflight

Запрос с JSON и заголовком `Authorization` требует предварительного запроса `OPTIONS`. Браузер указывает адрес страницы в `Origin`, а метод и имена заголовков будущего запроса передаёт отдельно.

```powershell
$url = 'http://127.0.0.1:8000/api/requests/'
$preflight = @(
  '-X', 'OPTIONS',
  '-H', 'Access-Control-Request-Method: POST',
  '-H', 'Access-Control-Request-Headers: authorization, content-type'
)

curl.exe -sS -i @preflight -H 'Origin: http://localhost:5173' $url
curl.exe -sS -i @preflight -H 'Origin: http://localhost:5174' $url
```

В первом ответе будет `Access-Control-Allow-Origin: http://localhost:5173`. В `Access-Control-Allow-Methods` будет `POST`, а в `Access-Control-Allow-Headers` будут `authorization` и `content-type`. Во втором ответе браузерного разрешения не будет, потому что порт 5174 отсутствует в списке. Решение браузера зависит от заголовков ответа, поэтому один только статус `200 OK` разрешение не подтверждает.

Для проверки Djoser повторите первый запрос с адресом `http://127.0.0.1:8000/auth/token/login/`.

## Настройки Django

- `requirements.txt` добавляет пакет `django-cors-headers`.
- `agency/settings_cors.py` загружает базовые настройки Django и ставит `CorsMiddleware` первым в цепочке. Middleware успевает обработать `OPTIONS` до представления и добавляет CORS-заголовки в ответы нужных маршрутов.
- `CORS_ALLOWED_ORIGINS` задаёт точные адреса страниц, включая схему, имя хоста и порт. `CORS_URLS_REGEX` ограничивает обработку маршрутами API и Djoser.
- `manage.py`, `agency/asgi.py` и `agency/wsgi.py` выбирают `agency.settings_cors` при обычном запуске ЛР3.
