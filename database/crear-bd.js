// Prepara la base de datos de Sa Festa en MongoDB.
// Uso, desde la carpeta G8ESDIB:  node database/crear-bd.js
//
// Crea la colección "fiestas" con sus reglas de validación e índices.
// Se puede ejecutar más de una vez: no borra ni modifica las fiestas guardadas.

import 'dotenv/config';
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
const dbName = process.env.MONGODB_DB || process.env.MONGO_DB;

if (!uri || !dbName) {
  console.error('Faltan MONGO_URI o MONGO_DB en el archivo .env');
  process.exit(1);
}

// Los mismos campos que envía backend.html y guarda server.js
const validator = {
  $jsonSchema: {
    bsonType: 'object',
    required: ['nombre', 'tipo_fiesta', 'photos'],
    properties: {
      nombre: { bsonType: 'string', minLength: 1 },
      tipo_fiesta: { bsonType: 'string', minLength: 1 },
      localizacion: { bsonType: ['string', 'null'] },
      fecha: { bsonType: ['date', 'null'] },
      descripcion: { bsonType: ['string', 'null'] },
      photos: {
        bsonType: 'array',
        items: {
          bsonType: 'object',
          required: ['blobName'],
          properties: {
            blobName: { bsonType: 'string' }, // ruta del archivo en Azure Storage
            mime: { bsonType: 'string' },
            size: { bsonType: 'number' },
            uploadedAt: { bsonType: 'date' }
          }
        }
      }
    }
  }
};

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(dbName);

  const existe = await db.listCollections({ name: 'fiestas' }).hasNext();

  if (existe) await db.command({ collMod: 'fiestas', validator });
  else await db.createCollection('fiestas', { validator });

  await db.collection('fiestas').createIndexes([
    { key: { fecha: 1 }, name: 'por_fecha' },
    { key: { tipo_fiesta: 1 }, name: 'por_tipo' }
  ]);

  const total = await db.collection('fiestas').countDocuments();
  console.log(`✅ "${dbName}.fiestas" ${existe ? 'actualizada' : 'creada'} (${total} fiestas)`);
} catch (err) {
  console.error('No se pudo preparar la base de datos:', err.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
