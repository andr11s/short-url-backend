# Configuración Centralizada

Este directorio contiene la configuración centralizada de la aplicación usando dotenv para la gestión de variables de entorno.

## Estructura

```
config/
├── index.ts      # Archivo principal de configuración
└── README.md     # Esta documentación
```

## Uso

### Importación

```typescript
import { config, validateConfig } from './config';
```

### Validación de Configuración

Siempre llama a `validateConfig()` al inicio de tu aplicación:

```typescript
import { validateConfig } from './config';

// Validar configuración al inicio
validateConfig();
```

### Acceso a la Configuración

La configuración está organizada en secciones:

```typescript
// Base de datos
config.database.url

// Servidor
config.server.port
config.server.baseUrl

// Configuración X402
config.x402.privateSellerKey
config.x402.privateFacilitatorKey
config.x402.privateNetwork
config.x402.paymentAddress

// Opcional
config.testOwnerId
```

## Variables de Entorno

### Requeridas

- `DATABASE_URL`: URL de conexión a PostgreSQL
- `PORT`: Puerto del servidor (default: 3000)
- `BASE_URL`: URL base de la aplicación (default: http://localhost:3000)
- `PRIVATE_SELLER_KEY`: Clave privada del vendedor para X402
- `PRIVATE_FACILITATOR_KEY`: URL del facilitador X402
- `PRIVATE_NETWORK`: Red blockchain (default: base-sepolia)
- `X402_PAYMENT_ADDRESS`: Dirección de wallet para pagos

### Opcionales

- `TEST_OWNER_ID`: ID de propietario para pruebas

## Validación

La función `validateConfig()` realiza las siguientes validaciones:

- ✅ Verifica que `DATABASE_URL` sea una URL PostgreSQL válida
- ✅ Valida que `PORT` sea un número válido entre 1-65535
- ✅ Confirma que `BASE_URL` sea una URL válida
- ✅ Asegura que todas las variables requeridas estén presentes

## Ejemplo de Archivo .env

```bash
# Database Configuration
DATABASE_URL=postgresql://shortener_user:shortener_pass@localhost:5432/shortener

# Server Configuration
PORT=3000
BASE_URL=http://localhost:3000

# X402 Payment Configuration
PRIVATE_SELLER_KEY=your_private_key_here
PRIVATE_FACILITATOR_KEY=https://your-facilitator-url.com
PRIVATE_NETWORK=base-sepolia
X402_PAYMENT_ADDRESS=0xYourWalletAddressHere

# Optional
TEST_OWNER_ID=test-user-123
```

## Beneficios

- ✅ **Centralización**: Toda la configuración en un solo lugar
- ✅ **Validación**: Verificación automática de configuración al inicio
- ✅ **TypeScript**: Tipado completo para mejor desarrollo
- ✅ **Mantenibilidad**: Fácil de modificar y extender
- ✅ **Seguridad**: Valores por defecto seguros para desarrollo
