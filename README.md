# Portal RSU · Emprende Digital Adulto Mayor

Universidad Andina del Cusco · Escuela Profesional de Ingeniería de Sistemas · 2026-II

Vitrina intermediaria para 28 emprendimientos de adultos mayores en 6 módulos productivos.
Sin pasarela de pagos: el carrito genera un pedido que se envía al WhatsApp del emprendedor.

| Carpeta | Contenido | Dueño |
|---|---|---|
| `database/schema_rsu_master_v03.sql` | Script SQL maestro (MySQL 8.4 LTS, idempotente) | Grupo 7 |
| `backend/` | Archivos de Laravel 13 + Sanctum que se copian sobre un proyecto `laravel new` | Núcleo G7; `app/Modules/Gx_*` de cada grupo |
| `frontend/` | React 19 + Vite + Tailwind CSS 4 | Núcleo G7; `src/modules/gx-*` de cada grupo |
| `.github/` | CODEOWNERS y plantilla de Pull Request | Grupo 7 |

## Arranque rápido

```bash
# 1. Base de datos
mysql -u root -p < database/schema_rsu_master_v03.sql

# 2. Backend (una sola vez: crea Laravel 13 y copia el esqueleto del núcleo encima)
composer create-project laravel/laravel:^13.0 backend-tmp
cp -rn backend-tmp/. backend/          # -n: no sobrescribe los archivos del núcleo
rm -rf backend-tmp
cd backend
composer require laravel/sanctum
rm -f database/migrations/*            # el esquema lo gobierna el SQL maestro
cp .env.example .env && php artisan key:generate
php artisan storage:link
php artisan serve                      # http://localhost:8000

# 3. Frontend
cd ../frontend
cp .env.example .env
npm install
npm run dev                            # http://localhost:5173
```

Usuarios de prueba (contraseña `RsuUac2026!`): `superadmin_g7`, `admin_g1` … `admin_g6`, `cliente_demo`.
Cámbialos o desactívalos antes de publicar el portal.

El manual técnico completo (base de datos, credenciales, ramas y reglas de GitHub) está en el
documento "Manual técnico del Portal RSU" que entrega el Grupo 7.
