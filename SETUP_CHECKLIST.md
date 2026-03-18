# ✅ Setup Checklist - EasyMarket

Use esta lista para verificar que todo está correctamente configurado.

---

## 🎯 Preparación Inicial

- [ ] Node.js 18+ instalado: `node --version`
- [ ] npm 9+ instalado: `npm install -g npm@latest`
- [ ] Git configurado: `git config user.name` y `git config user.email`
- [ ] Repositorio clonado: `git clone <url>`
- [ ] Carpeta correcta: `cd easymarket`

---

## 📦 Dependencias

- [ ] Ejecutar: `npm install`
- [ ] Completó sin errores
- [ ] `node_modules/` existe
- [ ] `package-lock.json` actualizado

---

## 🔐 Variables de Entorno

### Creación

- [ ] Crear archivo `.env.local`
- [ ] Copiar desde `.env.local.example`

### Supabase

- [ ] `NEXT_PUBLIC_SUPABASE_URL` completado
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` completado
- [ ] `SUPABASE_SERVICE_ROLE_KEY` completado
- [ ] Proyecto Supabase creado
- [ ] Schema ejecutado en SQL Editor

### Google OAuth

- [ ] Proyecto en Google Cloud Console creado
- [ ] Google+ API habilitado
- [ ] OAuth credentials creados
- [ ] `AUTH_GOOGLE_ID` completado
- [ ] `AUTH_GOOGLE_SECRET` completado
- [ ] Localhost redirect URI configurado

### NextAuth

- [ ] `AUTH_SECRET` generado: `openssl rand -base64 32`
- [ ] `AUTH_SECRET` pegado en `.env.local`
- [ ] No está vacío o "placeholder"

### Stripe

- [ ] Cuenta Stripe creada
- [ ] Modo Test activado
- [ ] `STRIPE_SECRET_KEY` completado (comienza con `sk_test_`)
- [ ] `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` completado (comienza con `pk_test_`)
- [ ] `STRIPE_WEBHOOK_SECRET` completado (para producción: configurar después)

### Resend

- [ ] Cuenta Resend creada
- [ ] `RESEND_API_KEY` completado

### Twilio (Opcional)

- [ ] Si usarás WhatsApp: variables completas
- [ ] Si NO: dejar vacío (graceful degradation)

### General

- [ ] `NEXT_PUBLIC_APP_URL=http://localhost:3000`

---

## 🗄️ Base de Datos

### Supabase

- [ ] Acceder a proyecto Supabase
- [ ] Ir a SQL Editor
- [ ] Copiar contenido de `supabase/schema.sql`
- [ ] Ejecutar script
- [ ] Sin errores en la ejecución
- [ ] Verificar tablas creadas:
  ```sql
  SELECT tablename FROM pg_tables WHERE schemaname='public';
  ```

### Verificaciones

- [ ] Tabla `cities` existe
- [ ] Tabla `categories` existe
- [ ] Tabla `products` existe
- [ ] Tabla `orders` existe
- [ ] Tabla `seller_profiles` existe
- [ ] RLS habilitado en tablas
- [ ] Políticas de seguridad aplicadas

---

## 🏗️ Compilación y Linting

- [ ] Build exitoso: `npm run build`
- [ ] Lint sin errores: `npm run lint`
- [ ] Sin advertencias críticas

---

## 🚀 Inicio en Desarrollo

- [ ] Ejecutar: `npm run dev`
- [ ] Servidor escuchando en `http://localhost:3000`
- [ ] Sin errores en la consola
- [ ] Aplicación carga en navegador

---

## 🧪 Testing Básico

### Homepage

- [ ] Pagina inicial carga
- [ ] Navbar aparece
- [ ] Logo visible
- [ ] Links de navegación visibles

### Autenticación

- [ ] Botón "Login" funciona
- [ ] Redirecciona a página de login
- [ ] Opción Google OAuth visible
- [ ] Flujo Google OAuth funciona
- [ ] After login: redirige a home
- [ ] Usuario aparece en navbar

### Productos

- [ ] Página de productos carga
- [ ] Productos se muestran (si hay en DB)
- [ ] Categorías funcionan
- [ ] Filtros funcionan (si existen)

### Vendedor

- [ ] Login como vendedor
- [ ] Puede acceder dashboard: `/seller/dashboard`
- [ ] Puede crear producto: `/seller/products/new`
- [ ] Formulario de producto funciona

### Órdenes

- [ ] Usuario comprador puede ver órdenes: `/orders`
- [ ] Vendedor puede ver órdenes de venta

---

## 📊 Verificaciones de Datos

### En Supabase SQL Editor

Ejecuta para verificar datos:

```sql
-- Ciudades
SELECT COUNT(*) FROM cities;

-- Categorías
SELECT COUNT(*) FROM categories;

-- Verificar RLS en productos
SELECT * FROM products LIMIT 1;
```

### En Navegador Console

- [ ] Sin errores rojo en DevTools (F12)
- [ ] Sin warnings críticos
- [ ] Network requests exitosos

---

## 🔧 Troubleshooting Rápido

Si algo no funciona, verifica:

| ¿Qué revisar? | Cómo verificar |
|---------------|----------------|
| Variables de entorno | `npm run dev` debería funcionar sin errores de conexión |
| Base de datos | Acceder a Supabase SQL Editor |
| Build | `npm run build` sin errores |
| Firebase/Auth | Google Cloud Console - Credentials correctos |
| Stripe | Stripe Dashboard - API Keys copiadas correctamente |

---

## 📚 Documentación Creada

Archivos de referencia que se crearon:

- [ ] `README.md` - Documentación principal
- [ ] `SETUP_GUIDE.md` - Guía paso a paso de setup
- [ ] `DEPLOYMENT_GUIDE.md` - Guía para despliegue a producción
- [ ] `API_REFERENCE.md` - Referencia de endpoints
- [ ] `.env.local.example` - Template de variables
- [ ] `CLAUDE.md` - Documentación técnica (ya existía)

---

## 🚀 Próximos Pasos

Después de completar este checklist:

1. **Crear datos de prueba**
   - Crea al menos 2-3 productos
   - Crea 2 vendedores diferentes

2. **Hacer una compra de prueba**
   - Compra un producto con tarjeta de prueba Stripe
   - Verifica que la orden se crea

3. **Revisar emails**
   - Verifica que Resend envía notificaciones

4. **Revisar código**
   - Lee `CLAUDE.md` para entender arquitectura
   - Familiarízate con patrones de Server Actions

5. **Setup de producción**
   - Cuando estés listo, sigue `DEPLOYMENT_GUIDE.md`

---

## ❓ Preguntas Comunes

**P: ¿Debo hacer push de `.env.local`?**  
R: NO. Está en `.gitignore`. Nunca lo hagas.

**P: ¿Puedo usar yarn en lugar de npm?**  
R: Sí, pero se recomienda npm para consistencia.

**P: ¿Qué hacer si `npm install` falla?**  
R: Ejecuta: `npm cache clean --force` y luego `npm install` nuevamente.

**P: ¿Es necesario Twilio?**  
R: No, es opcional. Si no está configurado, el sistema continúa funcionando.

---

## 📞 Problemas Comunes

### "Can't reach database server"
```bash
# Verifica credenciales Supabase
# Verifica que SUPABASE_SERVICE_ROLE_KEY es correcta
# Reinicia servidor: npm run dev
```

### "Invalid OAuth credentials"
```bash
# Verifica AUTH_GOOGLE_ID y AUTH_GOOGLE_SECRET
# Revisa que los redirect URIs están correctos en Google Cloud
```

### "Port 3000 already in use"
```bash
# Ejecuta en otro puerto: npm run dev -- -p 3001
# O: kill el proceso anterior: lsof -ti:3000 | xargs kill -9
```

### "Module not found"
```bash
# Reinstala dependencias: rm -rf node_modules package-lock.json
# Luego: npm install
```

---

## ✨ ¡Completado!

Si todas las casillas están marcadas ✅, tu setup está correcto.

**¡Estás listo para desarrollar! 🚀**

---

## 📋 Última Verificación

```bash
# Última verificación antes de hacer commit:
npm run lint     # No errors
npm run build    # Build exitoso
npm run dev      # Servidor inicia en http://localhost:3000
```

Si todo funciona, estás 100% listo.

**¡Bienvenido a EasyMarket! 🎉**
