import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

// Interfaz para la configuración de la aplicación
export interface AppConfig {
  // Database
  database: {
    url: string;
  };

  // Server
  server: {
    port: number;
    baseUrl: string;
  };

  // X402 Payment Configuration
  x402: {
    privateSellerKey: string;
    privateFacilitatorKey: string;
    privateNetwork: string;
    paymentAddress: string;
  };

  // Optional
  testOwnerId?: string;
}

// Función para validar y obtener variables de entorno requeridas
function getRequiredEnvVar(name: string, defaultValue?: string): string {
  const value = process.env[name] || defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${name} is required but not set`);
  }
  return value;
}

// Función para obtener variables de entorno opcionales
function getOptionalEnvVar(name: string, defaultValue?: string): string | undefined {
  return process.env[name] || defaultValue;
}

// Configuración centralizada
export const config: AppConfig = {
  database: {
    url: getRequiredEnvVar('DATABASE_URL', 'postgresql://user:pass@localhost:5432/shortener'),
  },

  server: {
    port: parseInt(getRequiredEnvVar('PORT', '3000'), 10),
    baseUrl: getRequiredEnvVar('BASE_URL', 'http://localhost:3000'),
  },

  x402: {
    privateSellerKey: getRequiredEnvVar('PRIVATE_SELLER_KEY', 'your_private_key_here'),
    privateFacilitatorKey: getRequiredEnvVar('PRIVATE_FACILITATOR_KEY', 'https://your-facilitator-url.com'),
    privateNetwork: getRequiredEnvVar('PRIVATE_NETWORK', 'base-sepolia'),
    paymentAddress: getRequiredEnvVar('X402_PAYMENT_ADDRESS', '0xYourWalletAddressHere'),
  },

  testOwnerId: getOptionalEnvVar('TEST_OWNER_ID'),
};

// Función para validar la configuración al inicio
export function validateConfig(): void {
  try {
    // Validar que la URL de la base de datos sea válida
    const url = new URL(config.database.url);
    if (!url.protocol.startsWith('postgresql')) {
      throw new Error('DATABASE_URL must be a valid PostgreSQL connection string');
    }

    // Validar que el puerto sea válido
    if (isNaN(config.server.port) || config.server.port < 1 || config.server.port > 65535) {
      throw new Error('PORT must be a valid port number between 1 and 65535');
    }

    // Validar que BASE_URL sea una URL válida
    new URL(config.server.baseUrl);

    console.log('✅ Configuration validation successful');
  } catch (error) {
    console.error('❌ Configuration validation failed:', error);
    throw error;
  }
}

// Exportar configuración individual para compatibilidad
export const {
  database,
  server,
  x402,
} = config;
