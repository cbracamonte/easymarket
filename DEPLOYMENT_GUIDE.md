# 🚀 Guía de Despliegue a Producción - EasyMarket

Esta guía te ayudará a desplegar EasyMarket a producción de manera segura y confiable.

---

## 📋 Pre-Requisitos de Despliegue

- ✅ Proyecto completamente funcional en desarrollo
- ✅ Código limpio (sin console.logs, comentarios de debug)
- ✅ ESLint sin errores (`npm run lint`)
- ✅ Build exitoso (`npm run build`)
- ✅ Todos los tests pasando (si aplica)
- ✅ Repositorio en GitHub (para Vercel)
- ✅ Cuenta en Vercel (https://vercel.com)

---

## 1. Preparar el Código

### 1.1 Limpiar el Código

```bash
# Verificar linting
npm run lint

# Compilar y verificar build
npm run build
```

### 1.2 Hacer Commit Final

```bash
git add -A
git commit -m "chore: prepare for production deployment"
git push origin main
```

---

## 2. Configurar Vercel

### 2.1 Conectar Repositorio a Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Click en **"New Project"**
3. Click en **"Import Git Repository"**
4. Selecciona tu repositorio GitHub `easymarket`
5. Click **"Import"**

### 2.2 Configurar Variables de Entorno en Vercel

1. En la página de configuración del proyecto, ve a **"Environment Variables"**
2. Agrega todas las variables de `.env.local`:

**Variables Secretas (no públicas):**
```
SUPABASE_SERVICE_ROLE_KEY = (tu valor)
AUTH_SECRET = (tu valor)
AUTH_GOOGLE_SECRET = (tu valor)
STRIPE_SECRET_KEY = (tu valor)
STRIPE_WEBHOOK_SECRET = (tu valor)
RESEND_API_KEY = (tu valor)
TWILIO_ACCOUNT_SID = (opcional)
TWILIO_AUTH_TOKEN = (opcional)
```

**Variables Públicas (marca "Exposed to Client"):**
```
NEXT_PUBLIC_SUPABASE_URL = (tu valor)
NEXT_PUBLIC_SUPABASE_ANON_KEY = (tu valor)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = (tu valor)
NEXT_PUBLIC_APP_URL = https://tu-dominio.com
TWILIO_WHATSAPP_FROM = (opcional)
```

**⚠️ Importante:**
- Las variables públicas (`NEXT_PUBLIC_*`) serán incluidas en el bundle del cliente
- Las variables secretas serán seguras y solo accesibles en el servidor

### 2.3 Seleccionar Root Directory

- Asegúrate que el Root Directory es: `/` (root del repositorio)

### 2.4 Hacer Deploy

1. Click en **"Deploy"**
2. Espera a que el build complete (5-10 minutos)
3. Una vez completado, deberías ver: **"Congratulations"**
4. Vercel te proporcionará una URL como: `https://easymarket-abc123.vercel.app`

---

## 3. Configurar Dominio Personalizado (Opcional)

### 3.1 Agregar Dominio en Vercel

1. En configuración del proyecto → **"Domains"**
2. Click en **"Add Domain"**
3. Ingresa tu dominio (ej: `easymarket.com`)
4. Sigue las instrucciones de DNS de tu proveedor

### 3.2 Actualizar Variables de Entorno

Si usas dominio personalizado, actualiza en Vercel:

```
NEXT_PUBLIC_APP_URL = https://easymarket.com
```

---

## 4. Configurar Webhooks en Producción

### 4.1 Stripe Webhook

1. Ve a [Stripe Dashboard](https://dashboard.stripe.com)
2. Ve a **Developers** → **Webhooks**
3. Si hay un webhook test, elimínalo o actualiza
4. Click en **"Add endpoint"**
5. URL: `https://tu-dominio.com/api/webhooks/stripe`
6. Events:
   - ✅ `checkout.session.completed`
   - ✅ `account.updated`
7. Click **"Add endpoint"**
8. Copia el **Signing secret** (comienza con `whsec_`)
9. Actualiza en Vercel: `STRIPE_WEBHOOK_SECRET = whsec_xxx`

### 4.2 Google OAuth Redirects

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Ve a **APIs & Services** → **Credentials**
3. Edita tu OAuth app
4. En **Authorized redirect URIs**, agrega:
   ```
   https://tu-dominio.com/api/auth/callback/google
   ```

### 4.3 Supabase Configuration

En tu proyecto Supabase, ve a **Authentication** → **URL Configuration**:

1. **Redirect URL:** `https://tu-dominio.com/auth/callback`
2. **Site URL:** `https://tu-dominio.com`

---

## 5. Verificar Funcionamiento en Producción

### 5.1 Checklist

- [ ] Página principal carga sin errores
- [ ] Login con Google OAuth funciona
- [ ] Puedes ver productos en el catálogo
- [ ] Como vendedor, puedes crear producto
- [ ] Como comprador, puedes hacer checkout
- [ ] Recibes emails de notificación
- [ ] Las órdenes se sincronizan correctamente

### 5.2 Monitorear Logs

En Vercel:
1. Ve a **"Deployments"** → Click en tu deployment
2. Ve a **"Function Logs"** para ver errores de servidor
3. En navegador, abre Developer Tools (F12) → Console para errores de cliente

### 5.3 Testing de Pagos

**Con Stripe en Test Mode:**

Números de tarjeta de prueba:
- Éxito: `4242 4242 4242 4242`
- Fallo: `4000 0000 0000 0002`
- Expiración: Cualquier fecha futura
- CVC: Cualquier número de 3 dígitos

---

## 6. Configuración de DNS (Si Usas Dominio Personalizado)

### 6.1 Registrado con Vercel Nameservers (Recomendado)

Vercel maneja todo automáticamente.

### 6.2 Registrado con Otro Proveedor

Si tu dominio está registrado en GoDaddy, Namecheap, etc:

1. En Vercel, ve a **Domains**
2. Ve a tu dominio
3. Copia los **Nameservers** de Vercel
4. Ve a tu proveedor de dominio
5. Actualiza los nameservers
6. Espera 24-48 horas para que se propague

---

## 7. Monitoreo y Mantenimiento

### 7.1 Alertas en Vercel

1. Ve a **Settings** → **Alerts**
2. Activa notificaciones para:
   - Build failures
   - Deployment errors
   - Production errors

### 7.2 Revisar Performance

En Vercel, ve a **Analytics**:
- Core Web Vitals
- Request latency
- Edge functions usage

### 7.3 Logs

```bash
# Ver logs locales (necesita SSH a Vercel)
vercel logs
```

---

## 8. Actualizaciones y Botones

### 8.1 Hacer una Actualización

```bash
# Hacer cambios localmente
git add -A
git commit -m "feat: add new feature"
git push origin main

# Vercel automáticamente hará deploy
```

### 8.2 Revertir a una Versión Anterior

En Vercel:
1. Ve a **Deployments**
2. Encuentra el deployment anterior
3. Click en los tres puntos → **"Promote to Production"**

---

## 9. Escalabilidad

### 9.1 Supabase

Para bases de datos con mucho tráfico:
- Ve a Supabase Dashboard → **Project Settings** → **Billing**
- Considera upgrade a plan Pro

### 9.2 Stripe

Stripe maneja escalabilidad automáticamente.

### 9.3 Vercel

Vercel automáticamente escala basado en traffic.

---

## 10. Seguridad en Producción

### 10.1 Revisar Secrets

```bash
# NO HAGAS PUSH de secretos a GitHub
# En .env.local está ignorado en .gitignore
# Está bien, los secrets están solo en Vercel
```

### 10.2 Rate Limiting

Recomendado configurar en Vercel o Supabase para evitar abuso.

### 10.3 HTTPS

✅ Vercel automáticamente usa HTTPS con certificado SSL/TLS.

### 10.4 CORS

Si necesitas APIs externas:
1. Ve a `src/lib/` y revisa headers de CORS
2. Configura dominios permitidos

---

## 11. Rollback en Emergencia

Si algo sale mal después del despliegue:

### 11.1 Rollback Inmediato

```bash
# Localmente, revertir el commit
git revert <commit-hash>
git push origin main

# Vercel automáticamente redeploy
```

### 11.2 En Vercel UI

1. Ve a **Deployments**
2. Encuentra el deployment anterior estable
3. Click en tres puntos → **"Promote to Production"**

---

## 12. Checklist Final

Antes de considerar tu app en producción:

- [ ] Todos los tests pasando
- [ ] ESLint sin errores
- [ ] Build local exitoso
- [ ] Webhooks configurados en Stripe
- [ ] Variables de entorno en Vercel
- [ ] Google OAuth redirects actualizados
- [ ] Dominio personalizado (si aplica)
- [ ] HTTPS funcionando
- [ ] Analytics activados
- [ ] Alertas configuradas
- [ ] Documentación del equipo actualizada
- [ ] Plan de rollback en lugar

---

## 📞 Troubleshooting en Producción

| Problema | Solución |
|----------|----------|
| OAuth no funciona | Revisa Google OAuth redirects URI |
| Webhooks no se reciben | Verifica URL del webhook, asegúrate que Stripe puede acceder |
| Database timeout | Contacta Supabase support, considera upgrade de plan |
| 502 Bad Gateway | Verifica Function Logs en Vercel, revisa auth credentials |
| CORS errors | Configura headers de CORS en API routes |
| Memory limit exceeded | Optimiza queries a Supabase, divide en chunksmenores |

---

## 📚 Referencias

- [Vercel Deployment Docs](https://vercel.com/docs/deployments/overview)
- [Vercel Environment Variables](https://vercel.com/docs/environment-variables/overview)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Supabase Environment Setup](https://supabase.com/docs/guides/self-hosting/docker)
- [NextAuth Deployment](https://next-auth.js.org/deployment)

---

## ✨ ¡Felicidades!

Tu app está en producción. Monitorea regularmente y mantén las dependencias actualizadas.

**¡Bienvenido a las grandes ligas! 🎉**
