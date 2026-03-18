# 🔌 API Routes & Server Actions Reference

Referencia rápida de todos los endpoints y server actions disponibles en EasyMarket.

---

## API Routes (`src/app/api/`)

### Authentication

#### `POST /api/auth/register`
Registrar nuevo usuario con email y contraseña.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Status Codes:**
- `201` - Usuario registrado exitosamente
- `400` - Validación de datos fallida
- `409` - Email ya registrado

---

### Seller Management

#### `POST /api/seller/create-profile`
Crear perfil de vendedor para usuario autenticado.

**Request Body:**
```json
{
  "displayName": "Mi Tienda",
  "bio": "Descripción de mi tienda",
  "whatsappNumber": "+51999123456",
  "cityId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "seller": {
    "id": "uuid",
    "userId": "uuid",
    "displayName": "Mi Tienda",
    "bio": "Descripción de mi tienda"
  }
}
```

**Auth:** Requerida

---

### Stripe Integration

#### `POST /api/stripe/create-checkout`
Crear sesión de checkout de Stripe para una orden.

**Request Body:**
```json
{
  "productId": "uuid",
  "quantity": 1
}
```

**Response:**
```json
{
  "sessionId": "cs_test_...",
  "url": "https://checkout.stripe.com/pay/cs_test_..."
}
```

**Auth:** Requerida

---

#### `POST /api/stripe/create-connect-account`
Crear cuenta Stripe Connect Express para vendedor.

**Request Body:**
```json
{
  "sellerId": "uuid"
}
```

**Response:**
```json
{
  "accountId": "acct_1234567890",
  "onboardingUrl": "https://connect.stripe.com/onboarding/acct_..."
}
```

**Auth:** Requerida (solo vendedor)

---

#### `POST /api/stripe/onboarding-link`
Obtener link para completar onboarding de Stripe Connect.

**Request Body:**
```json
{
  "sellerId": "uuid"
}
```

**Response:**
```json
{
  "url": "https://connect.stripe.com/onboarding/acct_..."
}
```

**Auth:** Requerida

---

### Webhooks

#### `POST /api/webhooks/stripe`
Webhook para eventos de Stripe (automático - no llamar manualmente).

**Events Manejados:**
- `checkout.session.completed` - Marcar orden como pagada
- `account.updated` - Actualizar estado de onboarding de vendedor

**Verificación:** Requiere firma válida de Stripe

---

## Server Actions (`src/app/*/actions.ts`)

### Profile Management

#### `updateProfile(data)`
Actualizar perfil del usuario autenticado.

**Location:** `src/app/profile/actions.ts`

**Parameters:**
```typescript
interface ProfileUpdate {
  name?: string
  image?: string
  bio?: string
}
```

**Returns:**
```typescript
{
  success: boolean
  error?: string
  data?: User
}
```

**Auth:** Requerida

---

### Seller Operations

#### `updateSellerProfile(data)`
Actualizar perfil de vendedor.

**Location:** `src/app/profile/actions.ts`

**Parameters:**
```typescript
interface SellerProfileUpdate {
  displayName?: string
  bio?: string
  whatsappNumber?: string
  cityId?: string
}
```

**Returns:**
```typescript
{
  success: boolean
  error?: string
  data?: SellerProfile
}
```

**Auth:** Requerida (solo propietario)

---

### Product Management

#### `createProduct(data)`
Crear nuevo producto como vendedor.

**Location:** `src/app/seller/products/actions.ts`

**Parameters:**
```typescript
interface ProductInput {
  title: string
  description: string
  priceCents: number
  condition: 'new' | 'like_new' | 'good' | 'fair'
  categoryId: string
  images: string[]
}
```

**Returns:**
```typescript
{
  success: boolean
  error?: string
  data?: Product
}
```

**Validations:**
- Título: 10-100 caracteres
- Descripción: 20-5000 caracteres
- Precio: > 0
- Sin palabras prohibidas (moderation)

**Auth:** Requerida (solo vendedor)

---

#### `updateProduct(id, data)`
Actualizar producto existente.

**Location:** `src/app/seller/products/actions.ts`

**Parameters:**
```typescript
interface ProductUpdate {
  title?: string
  description?: string
  priceCents?: number
  condition?: 'new' | 'like_new' | 'good' | 'fair'
  categoryId?: string
  images?: string[]
  status?: 'active' | 'inactive' | 'sold' | 'deleted'
}
```

**Returns:**
```typescript
{
  success: boolean
  error?: string
  data?: Product
}
```

**Auth:** Requerida (solo dueño)

---

#### `deleteProduct(id)`
Marcar producto como eliminado (soft delete).

**Location:** `src/app/seller/products/actions.ts`

**Parameters:**
```typescript
id: string // Product UUID
```

**Returns:**
```typescript
{
  success: boolean
  error?: string
}
```

**Auth:** Requerida (solo dueño)

---

### Order Management

#### `updateOrderStatus(orderId, newStatus, note)`
Actualizar estado de una orden.

**Location:** `src/app/seller/orders/actions.ts`

**Parameters:**
```typescript
{
  orderId: string           // Order UUID
  newStatus: OrderStatus    // 'preparing' | 'shipped' | 'delivered' | 'cancelled'
  note?: string            // Nota adicional
}
```

**Returns:**
```typescript
{
  success: boolean
  error?: string
  data?: Order
}
```

**Valid Transitions:**
```
pending_payment → paid → preparing → shipped → delivered
pending_payment → cancelled
paid → cancelled (si aún no se envió)
```

**Auth:** Requerida (solo vendedor que es dueño)

---

## Database Queries

### Get Active Products

```sql
SELECT * FROM products
WHERE status = 'active'
ORDER BY created_at DESC
LIMIT 20;
```

### Get Orders by Seller

```sql
SELECT * FROM orders
WHERE seller_id = $1
ORDER BY created_at DESC;
```

### Get Order Status History

```sql
SELECT * FROM order_status_history
WHERE order_id = $1
ORDER BY created_at ASC;
```

---

## Error Codes

| Código | Descripción |
|--------|-------------|
| `401` | No autenticado |
| `403` | No autorizado (no es propietario del recurso) |
| `400` | Datos inválidos / Validación fallida |
| `404` | Recurso no encontrado |
| `409` | Conflicto (ej: email ya existe) |
| `500` | Error interno del servidor |

---

## Rate Limiting (Recomendado)

- **Auth endpoints:** 5 requests/minuto
- **Product endpoints:** 10 requests/minuto
- **Checkout:** 3 requests/minuto por usuario

---

## Testing con cURL

### Crear producto

```bash
curl -X POST http://localhost:3000/api/seller/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt-token>" \
  -d '{
    "title": "iPhone 14",
    "description": "iPhone 14 en perfecto estado",
    "priceCents": 399900,
    "condition": "like_new",
    "categoryId": "uuid",
    "images": ["url1", "url2"]
  }'
```

### Actualizar status de orden

```bash
curl -X POST http://localhost:3000/api/seller/orders/update-status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt-token>" \
  -d '{
    "orderId": "uuid",
    "newStatus": "shipped",
    "note": "Enviado con seguimiento #12345"
  }'
```

---

## Autenticación

Todos los endpoints/actions requieren autenticación usan JWT via NextAuth:

**Header:**
```
Authorization: Bearer <session-token>
```

**O cookies automáticas** si usas el cliente de navegador.

---

## Documentación Completa

Ver [CLAUDE.md](./CLAUDE.md) para detalles de arquitectura.
