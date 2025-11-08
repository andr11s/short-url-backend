# URL Shortener Backend API

Backend API para el acortador de URLs con soporte para micropagos x402, construido con Node.js, Express, TypeScript y PostgreSQL.

## 🏗️ Arquitectura

La aplicación sigue una arquitectura limpia con separación de responsabilidades:

```
short-url-backend/
├── config/           # Configuración centralizada con dotenv
├── db/               # Configuración de base de datos
├── controllers/      # Lógica de controladores HTTP
├── services/        # Lógica de negocio
├── repositories/    # Capa de acceso a datos
├── routes/         # Definición de rutas
├── middleware/     # Middleware personalizado (x402)
├── types/         # Definiciones TypeScript
└── index.ts       # Punto de entrada
```

## ⚙️ Configuración

La aplicación utiliza un sistema de configuración centralizada localizado en `config/index.ts`. Este sistema:

- ✅ **Carga automática** de variables de entorno con dotenv
- ✅ **Validación** de configuración al inicio de la aplicación
- ✅ **Tipado completo** con TypeScript
- ✅ **Valores por defecto** seguros para desarrollo

### Variables de Entorno

Crea un archivo `.env` basado en `env.example`:

```bash
cp env.example .env
```

**Variables requeridas:**
- `DATABASE_URL`: Conexión PostgreSQL
- `PORT`: Puerto del servidor (default: 3000)
- `BASE_URL`: URL base (default: http://localhost:3000)
- `PRIVATE_SELLER_KEY`: Clave X402
- `PRIVATE_FACILITATOR_KEY`: URL facilitador X402
- `PRIVATE_NETWORK`: Red blockchain (default: base-sepolia)
- `X402_PAYMENT_ADDRESS`: Dirección de pagos

Para más detalles, consulta [`config/README.md`](config/README.md).

## 🚀 Inicio Rápido

### 🐘 Opción Simple: Solo PostgreSQL

```bash
cd short-url-backend
./start-postgres.sh
```

### 🚀 Opción Completa: PostgreSQL + Backend

```bash
# Desde el directorio raíz del proyecto
./docker-start.sh

# O desde el directorio backend
cd short-url-backend
./start.sh
```

### 📋 Servicios Iniciados

- **PostgreSQL**: puerto `5432`
- **Backend API**: puerto `3000` (solo en opción completa)
- **Base de datos**: inicializada automáticamente con tablas `urls` y `metrics`

### Opción 2: Instalación Local

#### Prerrequisitos

- Node.js 18+
- PostgreSQL 12+
- npm o yarn

#### Instalación

1. **Clona el repositorio**
   ```bash
   cd short-url-backend
   ```

2. **Instala dependencias**
   ```bash
   npm install
   ```

3. **Configura variables de entorno**
   ```bash
   cp env.example .env
   # Edita .env con tus configuraciones
   ```

4. **Configura PostgreSQL**
   ```sql
   CREATE DATABASE shortener;
   CREATE USER shortener_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE shortener TO shortener_user;
   ```

5. **Ejecuta el proyecto**
   ```bash
   # Desarrollo (con hot reload)
   npm run dev

   # Producción (primero compilar)
   npm run build
   npm start

   # O ejecutar directamente sin compilar
   npm run start:dev
   ```

### 📜 Scripts Disponibles

- `npm run dev` - Desarrollo con hot reload
- `npm run dev:debug` - Desarrollo con debugger
- `npm run build` - Compilar TypeScript
- `npm run start` - Ejecutar versión compilada
- `npm run start:dev` - Ejecutar sin compilar (desarrollo)
- `npm run clean` - Limpiar archivos compilados
- `npm run docker:build` - Construir imagen Docker
- `npm run docker:run` - Ejecutar contenedor Docker

## 📡 API Endpoints

### Health Check
- **GET** `/health` - Verificar estado del servicio

### URLs
- **POST** `/api/shorten` - Crear URL corta
- **GET** `/api/urls` - Obtener URLs del usuario (requiere auth)
- **GET** `/:shortId` - Redireccionar a URL original

### Métricas
- **GET** `/api/metrics/:shortId` - Obtener métricas de una URL
- **GET** `/api/metrics` - Obtener todas las métricas
- **PUT** `/api/metrics/:shortId/payment` - Actualizar monto pagado

## 📝 Especificaciones de Endpoints

### POST /api/shorten

Crear una nueva URL corta.

**Request Body:**
```json
{
  "url": "https://example.com/very/long/url",
  "enablePayPerUse": false,
  "fee": 0.01
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "shortUrl": "http://localhost:3000/abc123",
    "shortId": "abc123",
    "originalUrl": "https://example.com/very/long/url",
    "enablePayPerUse": false,
    "fee": 0.01
  }
}
```

### GET /:shortId

Redireccionar a la URL original con tracking de métricas.

**Response (302):** Redirect a URL original

**Response (402) si requiere pago:**
```json
{
  "error": "Payment Required",
  "message": "This URL requires a payment of 0.01 USDC to access",
  "payment": {
    "amount": 0.01,
    "currency": "USDC",
    "network": "base-sepolia",
    "sellerAddress": "0x..."
  },
  "shortId": "abc123",
  "originalUrl": "https://example.com/..."
}
```

### GET /api/metrics/:shortId

Obtener métricas de una URL específica.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "shortId": "abc123",
    "totalClicks": 42,
    "totalRevenue": 0.42,
    "clicksByDate": [
      {
        "date": "2024-01-15",
        "clicks": 15,
        "revenue": 0.15
      }
    ]
  }
}
```

## 🗄️ Base de Datos

### Tablas

#### `urls`
```sql
CREATE TABLE urls (
  id SERIAL PRIMARY KEY,
  short_id VARCHAR(10) UNIQUE NOT NULL,
  original_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  owner_id VARCHAR(100),
  enable_pay_per_use BOOLEAN DEFAULT FALSE,
  fee DECIMAL(10,6) DEFAULT 0
);
```

#### `metrics`
```sql
CREATE TABLE metrics (
  id SERIAL PRIMARY KEY,
  short_id VARCHAR(10) REFERENCES urls(short_id) ON DELETE CASCADE,
  click_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(45),
  paid_amount DECIMAL(10,6) DEFAULT 0,
  user_agent TEXT,
  referrer TEXT
);
```

## 🔐 Variables de Entorno

| Variable | Descripción | Default |
|----------|-------------|---------|
| `DATABASE_URL` | URL de conexión PostgreSQL | `postgresql://user:pass@localhost:5432/shortener` |
| `PORT` | Puerto del servidor | `3000` |
| `BASE_URL` | URL base para short URLs | `http://localhost:3000` |
| `PRIVATE_SELLER_KEY` | Clave privada para x402 | - |
| `PRIVATE_FACILITATOR_KEY` | URL del facilitador x402 | - |
| `PRIVATE_NETWORK` | Red blockchain | `base-sepolia` |
| `X402_PAYMENT_ADDRESS` | Dirección de wallet para pagos | - |

## 🧪 Testing

### Pruebas básicas

1. **Health check:**
   ```bash
   curl http://localhost:3000/health
   ```

2. **Crear URL corta:**
   ```bash
   curl -X POST http://localhost:3000/api/shorten \
     -H "Content-Type: application/json" \
     -d '{"url": "https://example.com"}'
   ```

3. **Acceder a URL corta:**
   ```bash
   curl -L http://localhost:3000/{shortId}
   ```

## 🔄 Integración con x402

La integración con x402 está preparada pero simplificada para MVP:

- El middleware `x402PaymentMiddleware` verifica si una URL requiere pago
- Para URLs con `enablePayPerUse: true`, retorna HTTP 402
- Los pagos se registran en la tabla `metrics`
- Para producción, integrar con `x402-express` middleware

## 📦 Scripts NPM

- `npm run dev` - Ejecutar en modo desarrollo con recarga automática
- `npm run build` - Compilar TypeScript
- `npm start` - Ejecutar versión compilada
- `npm test` - Ejecutar tests (pendiente)

## 🔧 Desarrollo

### Estructura de archivos

- **Controllers**: Manejan requests HTTP y responses
- **Services**: Contienen lógica de negocio
- **Repositories**: Abstracción de acceso a datos
- **Routes**: Definición de endpoints
- **Middleware**: Funcionalidades transversales (x402, auth)
- **Types**: Interfaces TypeScript

### Convenciones

- Nombres de archivos en camelCase
- Clases con PascalCase
- Interfaces con prefijo `I` o sufijo descriptivo
- Métodos async/await para operaciones I/O
- Error handling consistente con try/catch

## 🚀 Deployment

### Producción

1. Configurar variables de entorno de producción
2. Ejecutar `npm run build`
3. Desplegar `dist/` con PM2 o similar
4. Configurar reverse proxy (nginx)
5. Configurar SSL/TLS

### Docker (futuro)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contribución

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC.
