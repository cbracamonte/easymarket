# EasyMarket 🛍️

Marketplace moderno para compra y venta de productos en Trujillo, Perú. Una plataforma web responsiva construida con las tecnologías más actuales.

## 📋 Descripción del Proyecto

**EasyMarket** es un marketplace digital que conecta compradores y vendedores locales en Trujillo. Ofrece funcionalidades completas de comercio electrónico incluyendo:

- 🛒 Catálogo de productos con múltiples categorías
- 💳 Pagos seguros con Stripe Connect
- 🔐 Autenticación con Google OAuth y credenciales
- 📦 Gestión de órdenes en tiempo real
- 🏪 Panel de control para vendedores
- 📱 Notificaciones por email y WhatsApp
- 👤 Perfiles de vendedor con validación KYC

## 🚀 Stack Tecnológico

### Frontend
- **Next.js 16** - Framework React con App Router
- **React 19** - Librería UI
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Estilos utilities
- **Lucide React** - Iconografía

### Backend & Servicios
- **Supabase** - Base de datos PostgreSQL + almacenamiento
- **NextAuth v5 (beta)** - Autenticación (Google OAuth + Email/Password)
- **Stripe Connect** - Pagos y gestión de vendedores
- **Resend** - Emails transaccionales
- **Twilio** - Notificaciones por WhatsApp
- **Zod v4** - Validación de esquemas

### Herramientas de Desarrollo
- **ESLint 9** - Linting (configuración flat)
- **TypeScript 5** - Compilación de tipos
- **Node.js 18+** - Runtime

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalados:

- **Node.js 18+** ([descargar](https://nodejs.org/))
- **npm 9+** o **yarn**
- **Git**

### Cuentas Externas Requeridas

Para funcionalidad completa, necesitarás crear cuentas en:

1. **Supabase** (https://supabase.com)
   - Base de datos PostgreSQL
   - Storage para imágenes
   - Autenticación

2. **Stripe** (https://stripe.com)
   - API Secret Key
   - Publishable Key
   - Webhook Secret (para Stripe Connect)

3. **Google Cloud Console** (https://console.cloud.google.com)
   - OAuth 2.0 credentials
   - ID y Secret de cliente

4. **Resend** (https://resend.com)
   - API Key para emails transaccionales

5. **Twilio** (https://twilio.com) - *Opcional*
   - Account SID
   - Auth Token
   - WhatsApp Sender Number

## 🔧 Instalación

### 1. Clonar el Repositorio

```bash
git clone <repository-url>
cd easymarket
```

### 2. Instalar Dependencias

```bash
npm install
```

### 3. Configurar Variables de Entorno

Copia el archivo `.env.local.example` (si existe) o crea uno nuevo:

```bash
cp .env.local.example .env.local
```

Completa las siguientes variables en `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# NextAuth
AUTH_SECRET=generate_with: openssl rand -base64 32
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend (Email)
RESEND_API_KEY=re_...

# Twilio (WhatsApp) - Opcional
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_FROM=whatsapp:+1234567890

# General
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Establecer Base de Datos

1. Accede a tu proyecto Supabase
2. Ve a SQL Editor
3. Ejecuta el script en `supabase/schema.sql`
4. Verifica que todas las tablas se crearon correctamente

### 5. Generar AUTH_SECRET

```bash
openssl rand -base64 32
```

Copia el resultado y pégalo en `AUTH_SECRET` en `.env.local`

## 🏃 Ejecutar el Proyecto

### Desarrollo

```bash
npm run dev
```

Accede a: http://localhost:3000

### Producción

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## 📁 Estructura del Proyecto

```
src/
├── app/                          # App Router de Next.js
│   ├── (auth)/                  # Rutas de autenticación
│   │   └── login/
│   ├── api/                     # API Routes
│   │   ├── auth/
│   │   ├── seller/
│   │   ├── stripe/
│   │   └── webhooks/
│   ├── checkout/                # Flujo de compra
│   ├── orders/                  # Historial de órdenes
│   ├── products/                # Catálogo de productos
│   ├── profile/                 # Perfil de usuario
│   ├── seller/
│   │   ├── dashboard/           # Dashboard del vendedor
│   │   ├── onboarding/          # Onboarding Stripe Connect
│   │   ├── orders/              # Gestión de órdenes
│   │   └── products/            # Gestión de productos
│   └── layout.tsx               # Layout principal
│
├── lib/                         # Utilidades y configuración
│   ├── auth.ts                 # Configuración NextAuth
│   ├── stripe.ts               # Cliente Stripe
│   ├── supabase/               # Clientes Supabase
│   ├── notifications.ts        # Orquestación de notificaciones
│   ├── resend.ts              # Configuración Resend
│   ├── twilio.ts              # Configuración Twilio
│   └── constants.ts           # Constantes de la app
│
├── components/                  # Componentes React reutilizables
│   ├── ui/                     # Componentes UI base
│   ├── navbar.tsx              # Barra de navegación
│   └── loading-provider.tsx    # Proveedor de loading
│
├── types/                       # Tipos TypeScript
│   └── index.ts                # Tipos compartidos
│
└── middleware.ts               # Protección de rutas
```

## 🔑 Variables de Entorno Explicadas

| Variable | Descripción | Origen |
|----------|-------------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase | Supabase Dashboard |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Key anónima de Supabase | Supabase Dashboard |
| `SUPABASE_SERVICE_ROLE_KEY` | Key privilegiada (solo servidor) | Supabase Dashboard |
| `AUTH_SECRET` | Secreto para JWT (generar con openssl) | Generar localmente |
| `AUTH_GOOGLE_ID` | ID de cliente OAuth de Google | Google Cloud Console |
| `AUTH_GOOGLE_SECRET` | Secreto de cliente OAuth de Google | Google Cloud Console |
| `STRIPE_SECRET_KEY` | API Secret de Stripe (TEST) | Stripe Dashboard |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Publishable Key de Stripe | Stripe Dashboard |
| `STRIPE_WEBHOOK_SECRET` | Secreto del webhook de Stripe | Stripe Dashboard |
| `RESEND_API_KEY` | API Key de Resend | Resend Dashboard |
| `TWILIO_ACCOUNT_SID` | SID de cuenta Twilio | Twilio Console |
| `TWILIO_AUTH_TOKEN` | Token de autenticación Twilio | Twilio Console |
| `TWILIO_WHATSAPP_FROM` | Número WhatsApp Twilio | Twilio Console |
| `NEXT_PUBLIC_APP_URL` | URL pública de la aplicación | Variable local |

## ⚙️ Configuración Detallada

### Supabase Setup

1. **Crear Proyecto**
   - Ve a supabase.com → New Project
   - Configura región más cercana
   - Anota URL y keys

2. **Ejecutar Schema**
   ```sql
   -- En SQL Editor de Supabase, ejecuta:
   \i supabase/schema.sql
   ```

3. **Verificar RLS**
   - Todas las tablas deben tener Row Level Security habilitado
   - Las políticas están incluidas en schema.sql

### Stripe Connect Setup

1. **Crear Cuenta Stripe**
   - Ve a stripe.com/connect
   - Activa Connect en tu cuenta

2. **Obtener API Keys**
   - Stripe Dashboard → API Keys
   - Copia Secret Key (test mode)
   - Copia Publishable Key

3. **Configurar Webhook**
   - Stripe Dashboard → Developers → Webhooks
   - Endpoint URL: `https://tu-app.com/api/webhooks/stripe`
   - Eventos a escuchar:
     - `checkout.session.completed`
     - `account.updated`

### Google OAuth Setup

1. **Google Cloud Console**
   - Ve a console.cloud.google.com
   - Crea nuevo proyecto
   - Habilita Google+ API

2. **Crear OAuth Credentials**
   - Type: Web application
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://tu-app.com/api/auth/callback/google`

3. **Copiar Credentials**
   - Client ID → `AUTH_GOOGLE_ID`
   - Client Secret → `AUTH_GOOGLE_SECRET`

## 🔐 Seguridad

- ✅ **RLS (Row Level Security)** - Políticas de acceso a datos en Supabase
- ✅ **JWT Strategy** - NextAuth usa JWT con estrategia segura
- ✅ **Server Actions** - Validación en servidor con Zod
- ✅ **HTTPS Required** - En producción, todas las comunicaciones son HTTPS
- ✅ **Validación de firmas** - Webhooks verificados con secretos
- ✅ **Password Hashing** - bcryptjs para contraseñas
- ✅ **Rate Limiting** - Recomendado configurar en producción

## 📊 Patrones de Arquitectura

### Server Actions Pattern

Todas las mutaciones siguen un patrón consistente:

```typescript
'use server'

export async function updateProduct(id: string, data: ProductInput) {
  // 1. Autenticación
  const session = await auth()
  if (!session) return { error: 'Unauthorized' }
  
  // 2. Validación de permisos
  // 3. Validación de datos (Zod)
  // 4. Mutación
  // 5. Auditoría (si aplica)
  // 6. Retorno de resultado
  
  return { success: true, data }
}
```

### Data Flow

```
Server Components (fetch data)
         ↓
Client Components (UI interactivity)
         ↓
Server Actions (mutations with auth)
         ↓
Supabase (with RLS)
         ↓
External APIs (Stripe, Resend, Twilio)
```

## 🌍 Despliegue

### Vercel (Recomendado)

```bash
npm run deploy
```

O conecta tu repositorio GitHub directamente a Vercel.

### Configuración en Vercel

1. **Variables de Entorno**
   - Añade todas las variables en Project Settings
   - Marca `NEXT_PUBLIC_*` como públicas

2. **Webhooks de Stripe**
   - Actualiza URL a: `https://tu-app.vercel.app/api/webhooks/stripe`

3. **Google OAuth Redirects**
   - Añade `https://tu-app.vercel.app/api/auth/callback/google`

## 🧪 Testing

Actualmente no hay framework de testing configurado. Para añadir:

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

## 📝 Convenciones de Código

- **Componentes React** en TypeScript con tipos explícitos
- **Componentes Servidor** para data fetching
- **Componentes Cliente** marcados con `'use client'` solo cuando necesarios
- **Server Actions** para mutaciones
- **Estilos** con Tailwind CSS (no CSS-in-JS)
- **Validación** con Zod en servidor
- **Variables** en `camelCase`, tipos `PascalCase`
- **Rutas** con parámetros dinámicos entre `[brackets]`

## 🐛 Troubleshooting

### Error: "Can't reach database server"
- Verifica que `SUPABASE_SERVICE_ROLE_KEY` es correcto
- Asegúrate que el proyecto Supabase está activo

### Error: "Invalid OAuth credentials"
- Verifica que `AUTH_GOOGLE_ID` y `AUTH_GOOGLE_SECRET` son correctos
- Revisa los redirect URIs en Google Cloud Console

### Error: "Stripe connection failed"
- Verifica que `STRIPE_SECRET_KEY` comienza con `sk_test_`
- En producción, usará `sk_live_`

### Las notificaciones no se envían
- Si Twilio falla, el sistema continúa (graceful degradation)
- Resend es requerido para emails

## 📚 Documentación Adicional

- [CLAUDE.md](./CLAUDE.md) - Guía técnica detallada de arquitectura
- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [NextAuth.js Docs](https://authjs.dev)
- [Stripe Docs](https://stripe.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

## 🤝 Contribuir

1. Crea una rama para tu feature: `git checkout -b feature/amazing-feature`
2. Commit tus cambios: `git commit -m 'Add amazing feature'`
3. Push a la rama: `git push origin feature/amazing-feature`
4. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y propiedad de Braxions.

## 📞 Soporte

Para preguntas o reportar issues, contacta al equipo de desarrollo.

---

**Última actualización:** Marzo 2026  
**Versión:** 0.1.0  
**Status:** Development
