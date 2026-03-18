# 📖 Guía de Configuración Completa - EasyMarket

Sigue esta guía paso a paso para configurar el proyecto localmente.

## ✅ Checklist Pre-Requisitos

- [ ] Node.js 18+ instalado (`node --version`)
- [ ] npm 9+ instalado (`npm --version`)
- [ ] Git configurado
- [ ] Cuenta en Supabase (https://supabase.com)
- [ ] Cuenta en Stripe (https://stripe.com)
- [ ] Proyecto en Google Cloud Console (https://console.cloud.google.com)
- [ ] Cuenta en Resend (https://resend.com)

---

## 1️⃣ Clonar el Repositorio

```bash
git clone <your-repository-url>
cd easymarket
```

---

## 2️⃣ Instalar Dependencias

```bash
npm install
```

**Tiempo estimado:** 2-3 minutos

---

## 3️⃣ Configurar Supabase

### 3.1 Crear Proyecto Supabase

1. Ve a [supabase.com](https://supabase.com)
2. Click en "New Project"
3. Rellena los datos:
   - **Name:** `easymarket` (o similar)
   - **Database Password:** Guarda esto en lugar seguro
   - **Region:** Elige la más cercana (Sudamérica - São Paulo recomendado)
4. Click "Create new project"

### 3.2 Copiar Credenciales

Una vez creado, el dashboard te mostrará las credenciales:

1. Ve a **Settings** → **API**
2. Copia y guarda:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret → `SUPABASE_SERVICE_ROLE_KEY`

### 3.3 Ejecutar Schema de Base de Datos

1. Ve a **SQL Editor** en tu proyecto Supabase
2. Click en **New Query**
3. Abre el archivo `supabase/schema.sql` en tu editor local
4. Copia TODO el contenido
5. Pégalo en el editor SQL de Supabase
6. Click en **Run**

**⚠️ Importante:** Verifica que no hay errores en la ejecución.

### 3.4 Verificar Tablas

En SQL Editor, ejecuta:

```sql
SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname != 'pg_catalog' AND schemaname != 'information_schema';
```

Deberías ver tablas como: `cities`, `categories`, `seller_profiles`, `products`, `orders`, etc.

---

## 4️⃣ Configurar NextAuth (Google OAuth)

### 4.1 Crear Proyecto en Google Cloud

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Click en el menú desplegable de proyectos (arriba a la izquierda)
3. Click en **"NEW PROJECT"**
4. Nombre: `easymarket` (o similar)
5. Click "CREATE"

### 4.2 Habilitar Google+ API

1. En el dashboard, busca **"Google+ API"**
2. Click en el resultado
3. Click en **"ENABLE"**

### 4.3 Crear OAuth Credentials

1. Ve a **APIs & Services** → **Credentials**
2. Click en **"+ CREATE CREDENTIALS"** → **OAuth client ID**
3. Se te pedirá crear una "OAuth consent screen" primero:
   - Type: **External**
   - Click "CREATE"
   - Rellena el formulario básico (nombre, email)
   - En "Scopes," no necesitas agregar nada especial
   - Click "SAVE AND CONTINUE"

4. De regreso en Credentials:
   - Click en **"+ CREATE CREDENTIALS"** → **OAuth client ID**
   - Application type: **Web application**
   - Authorized JavaScript origins:
     ```
     http://localhost:3000
     http://localhost:3001
     ```
   - Authorized redirect URIs:
     ```
     http://localhost:3000/api/auth/callback/google
     ```
   - Click **CREATE**

### 4.4 Copiar Credenciales

Del modal que aparece, copia:
- **Client ID** → `AUTH_GOOGLE_ID`
- **Client Secret** → `AUTH_GOOGLE_SECRET`

---

## 5️⃣ Configurar Stripe

### 5.1 Crear Cuenta Stripe

1. Ve a [stripe.com](https://stripe.com)
2. Click en **Sign up**
3. Completa el registro

### 5.2 Acceder a API Keys

1. En el dashboard, ve a **Developers** → **API keys**
2. Asegúrate de estar en **Test mode** (switch arriba a la derecha)
3. Copia:
   - **Secret key** (donde comienza con `sk_test_`) → `STRIPE_SECRET_KEY`
   - **Publishable key** (donde comienza con `pk_test_`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

### 5.3 Configurar Webhook (Para Later)

Cuando despliegues, necesitarás hacer esto:

1. Ve a **Developers** → **Webhooks**
2. Click en **Add endpoint**
3. URL: `https://tu-app.com/api/webhooks/stripe`
4. Eventos:
   - `checkout.session.completed`
   - `account.updated`
5. Copia el **Signing secret** → `STRIPE_WEBHOOK_SECRET`

---

## 6️⃣ Configurar Resend (Email)

### 6.1 Crear Cuenta Resend

1. Ve a [resend.com](https://resend.com)
2. Click en **Sign up**
3. Completa el registro

### 6.2 Obtener API Key

1. Ve a **API Keys**
2. Click en **Generate API Key** (o copia si ya existe)
3. Copia → `RESEND_API_KEY`

---

## 7️⃣ Configurar Variables de Entorno

### 7.1 Crear archivo `.env.local`

```bash
cp .env.local.example .env.local
```

### 7.2 Rellenar `.env.local`

Abre `.env.local` y completa todas las variables que copiaste:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxxxx

# Google OAuth
AUTH_GOOGLE_ID=xxxxxxx.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=xxxxxxx

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxx

# Resend
RESEND_API_KEY=re_xxxxxxx

# Twilio (Opcional - déjalo vacío por ahora)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=

# General
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 7.3 Generar AUTH_SECRET

Abre terminal y ejecuta:

```bash
openssl rand -base64 32
```

Copia el resultado y pégalo en `AUTH_SECRET`:

```env
AUTH_SECRET=copied_value_here
```

---

## 8️⃣ Verificar la Instalación

### 8.1 Compilar TypeScript

```bash
npm run build
```

Esto debería completarse sin errores.

### 8.2 Ejecutar Linting

```bash
npm run lint
```

---

## 9️⃣ ¡Iniciar el Servidor!

```bash
npm run dev
```

**Deberías ver:**

```
> easymarket@0.1.0 dev
> next dev

 ▲ Next.js 16.1.7
 - Local:        http://localhost:3000
```

Abre http://localhost:3000 en tu navegador.

---

## 🔟 Testing Rápido

### 10.1 Homepage
- Deberías ver la página principal cargada
- Verifica que el navbar aparece

### 10.2 Login
- Click en **Login**
- Intenta con Google OAuth
- Deberías ser redirigido a Google
- Después de autenticarse, deberías volver a tu app

### 10.3 Base de Datos
- En la consola, no deberías ver errores SQL
- Si hay errores de RLS, verifica que la configuración de permisos es correcta en schema.sql

---

## 🐛 Troubleshooting

| Problema | Solución |
|----------|----------|
| `connect ECONNREFUSED` | Verifica que Supabase está activo. Revisa credenciales. |
| `Invalid OAuth credentials` | Verifica que `AUTH_GOOGLE_ID` y `AUTH_GOOGLE_SECRET` son exactos. |
| `STRIPE_WEBHOOK_SECRET not found` | Es normal en desarrollo. Necesitarás configurarlo al desplegar. |
| `Module not found` | Ejecuta `npm install` nuevamente. |
| `RLS policy violation` | Verifica que el schema.sql fue ejecutado completamente. |
| Puerto 3000 ya en uso | Ejecuta: `npm run dev -- -p 3001` |

---

## 📦 Próximos Pasos

Después de la configuración básica:

1. **Verificar cálculos de Stripe**
   - Test a checkout (requiere crear perfil de vendedor primero)

2. **Configurar Twilio (Opcional)**
   - Si necesitas notificaciones por WhatsApp

3. **Crear datos de prueba**
   - Crea categorías adicionales si es necesario
   - Crea pocos productos de prueba

4. **Revisar CLAUDE.md**
   - Comprende la arquitectura del proyecto

5. **Setup Webhooks en Producción**
   - Antes de ir a producción, configura webhooks reales

---

## ✨ ¡Estás Listo!

Ahora puedes:
- Modificar código en `src/`
- Crear nuevas features
- Hacer commits a tu repositorio

**¡Buena suerte! 🚀**

---

## 📚 Referencias

- [Supabase Docs](https://supabase.com/docs)
- [NextAuth Docs](https://next-auth.js.org/)
- [Stripe Integration Guide](https://stripe.com/docs/payments/checkout)
- [Next.js Documentation](https://nextjs.org/docs)
- [CLAUDE.md](./CLAUDE.md) - Arquitectura del proyecto
