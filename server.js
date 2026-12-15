
// IMPORTS
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { MongoClient, ObjectId } from 'mongodb';
import { BlobServiceClient } from '@azure/storage-blob';
import multer from 'multer';
import crypto from 'crypto';

// Cargar variables de entorno desde .env
dotenv.config();

// Configuraciones de entorno
const {
  MONGODB_URI,
  MONGODB_DB,
  port = process.env.PORT || 4000,
  AZURE_STORAGE_CONNECTION_STRING,
  AZURE_BLOB_CONTAINER,
  AZURE_STORAGE_ACCOUNT,
  AZURE_SAS_TOKEN
} = process.env;

// Verificar si falta algo crítico
if (
  !MONGODB_URI ||
  !MONGODB_DB ||
  !AZURE_STORAGE_CONNECTION_STRING ||
  !AZURE_BLOB_CONTAINER ||
  !AZURE_STORAGE_ACCOUNT ||
  !AZURE_SAS_TOKEN
) {
  console.error('Faltan variables de entorno: MONGODB_URI, MONGODB_DB, AZURE...');
  process.exit(1);
}

// Cliente de Azure Blob
const blobService = new BlobServiceClient(
  `https://${AZURE_STORAGE_ACCOUNT}.blob.core.windows.net?${AZURE_SAS_TOKEN}`
);

const container = blobService.getContainerClient(AZURE_BLOB_CONTAINER);

const app = express();

// Helper: genera URL pública con SAS incluido
function blobUrlWithSas(blobName) {
  return `https://${AZURE_STORAGE_ACCOUNT}.blob.core.windows.net/${AZURE_BLOB_CONTAINER}/${blobName}?${AZURE_SAS_TOKEN}`;
}

// Middlewares de seguridad y utilidades
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "connect-src": [
        "'self'",
        "http://127.0.0.1:4000",
        "https://esdibdemo.azurewebsites.net"
      ],
      "img-src": [
        "'self'",
        "https:",
        "data:",
        "https://esdibstorage.blob.core.windows.net"
      ],
    }
  }
}));

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Para que se vea desde azure
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.static(path.join(__dirname, 'public')));

// Configurar Multer para la subida de imágenes
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 10
  },
  fileFilter: (req, file, cb) => {
    const ok = /image\/(png|jpe?g|webp)/i.test(file.mimetype);
    cb(ok ? null : new Error('Solo imágenes (png/jpg/webp)'), ok);
  }
});

// Generador de nombres y extensiones para imágenes
const randomName = (ext = 'bin') =>
  crypto.randomBytes(16).toString('hex') + '.' + ext;

const extFromMime = m =>
  (m?.split('/')[1] || 'bin').replace('jpeg', 'jpg');

// Conexión a MONGODB
let client;
let db;

async function connectToMongo() {
  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(MONGODB_DB);
  console.log('✅ Conectado a MongoDB');
}

// Helpers de validación
function parseIntegerField(value, fieldName) {
  if (value === undefined || value === null || value === '') return null;

  const num = Number.parseInt(value, 10);

  if (Number.isNaN(num)) {
    throw new Error(`El campo "${fieldName}" debe ser un número entero`);
  }

  return num;
}

function parseDateField(value, fieldName) {
  if (!value) return null;

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) {
    throw new Error(`El campo "${fieldName}" no es una fecha válida`);
  }

  return d;
}

// Normalizar todos los datos de las fiestas antes de guardarlos
function normalizeFiestaPayload(body) {
  const {
    nombre,
    tipo_fiesta,
    localizacion,
    fecha,
    descripcion
  } = body;

  if (!nombre || !tipo_fiesta) {
    throw new Error('Los campos "nombre" y "tipo_fiesta" son obligatorios');
  }

  const payload = {
    nombre: String(nombre).trim(),
    tipo_fiesta: String(tipo_fiesta).trim(),
    localizacion: localizacion
      ? String(localizacion).trim()
      : null,
    fecha: parseDateField(fecha, 'fecha'),
    descripcion: descripcion
      ? String(descripcion).trim()
      : null
  };

  return payload;
}

// RUTAS

// GET: Para listar todas las fiestas de la BBDD
app.get('/api/fiestas', async (req, res) => {
  try {
    const fiestas = await db.collection('fiestas')
      .find({})
      .sort({ _id: -1 })
      .toArray();

    res.json(fiestas);

  } catch (err) {
    console.error('Error en GET /api/fiestas:', err);
    res.status(500).json({
      error: 'Error al obtener fiestas'
    });
  }
});

// POST: Crear fiestas + subir imágenes en AZURE
app.post('/api/fiestas', upload.array('files', 10), async (req, res) => {
  try {
    const fiesta = normalizeFiestaPayload(req.body);

    if (!fiesta.nombre || !fiesta.tipo_fiesta) {
      return res.status(400).json({
        error: 'Los campos "nombre" y "tipo_fiesta" son obligatorios'
      });
    }

    // 1) Inserta sin fotos para obtener _id
    const baseDoc = {
      ...fiesta,
      photos: []
    };

    const result = await db.collection('fiestas').insertOne(baseDoc);
    const _id = result.insertedId;

    // 2) Sube imágenes bajo carpeta del _id
    const files = Array.isArray(req.files) ? req.files : [];
    const photos = [];

    for (const f of files) {
      const ext = extFromMime(f.mimetype);
      const blobName = `fiestas/${_id}/${randomName(ext)}`;

      const block = container.getBlockBlobClient(blobName);

      await block.uploadData(f.buffer, {
        blobHTTPHeaders: {
          blobContentType: f.mimetype
        }
      });

      photos.push({
        blobName,
        mime: f.mimetype,
        size: f.size,
        uploadedAt: new Date()
      });
    }

    // 3) Actualiza el documento con las fotos
    if (photos.length) {
      await db.collection('fiestas').updateOne(
        { _id },
        {
          $push: {
            photos: { $each: photos }
          }
        }
      );
    }

    // 4) Devuelve el documento final
    const doc = await db.collection('fiestas').findOne({ _id });

    res.status(201).json(doc);

  } catch (err) {
    console.error('POST /api/fiestas error:', err);

    res.status(400).json({
      error: err.message || 'Error al crear fiesta'
    });
  }
});

// DELETE: Eliminar fiestas de la BBDD
app.delete('/api/fiestas/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'ID no válido'
      });
    }

    const result = await db.collection('fiestas').deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        error: 'Fiesta no encontrada'
      });
    }

    res.json({ ok: true });

  } catch (err) {
    console.error('Error en DELETE /api/fiestas/:id:', err);

    res.status(500).json({
      error: 'Error al eliminar fiesta'
    });
  }
});

// Función para buscar por objectid
function buildIdFilter(id) {
  const s = String(id || '').trim();

  const or = [{ _id: s }];

  if (ObjectId.isValid(s)) {
    or.unshift({ _id: new ObjectId(s) });
  }

  return { $or: or };
}

// PUT: Actualizar fiesta
app.put('/api/fiestas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const payload = normalizeFiestaPayload(req.body);

    // DEBUG LOGS
    console.log('[PUT] id:', id);
    console.log('[PUT] filter:', JSON.stringify(filter));

    // 1) Actualiza
    const r = await db.collection('fiestas').updateOne(
      filter,
      { $set: payload }
    );

    console.log(
      '[PUT] matched:',
      r.matchedCount,
      'modified:',
      r.modifiedCount
    );

    // 2) Si no existía, 404
    if (r.matchedCount === 0) {
      return res.status(404).json({
        error: 'Fiesta no encontrada'
      });
    }

    // 3) Devuelve el documento actual
    const updated = await db.collection('fiestas').findOne(filter);

    console.log('[PUT] returning _id:', updated?._id);

    return res.json(updated);

  } catch (err) {
    console.error('Error en PUT /api/fiestas/:id', err);

    return res.status(400).json({
      error: err.message || 'Error al actualizar fiesta'
    });
  }
});

// Comprobador para saber si el servidor responde
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// Devuelve fotos de una fiesta
app.get('/api/fiestas/:id/photos', async (req, res) => {
  try {
    const { id } = req.params;

    const fiesta = await db.collection('fiestas').findOne(
      buildIdFilter(id),
      { projection: { photos: 1 } }
    );

    if (!fiesta) {
      return res.status(404).json({
        error: 'Fiesta no encontrada'
      });
    }

    const out = (fiesta.photos || []).map(p => ({
      ...p,
      url: blobUrlWithSas(p.blobName)
    }));

    res.json(out);

  } catch (e) {
    res.status(400).json({
      error: e.message || 'Error al obtener fotos'
    });
  }
});

// ARRANQUE
connectToMongo()
  .then(() => {
    app.listen(port, () => {
      console.log(`🚀 API escuchando en http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo conectar a MongoDB:', err);
    process.exit(1);
  });

// CIERRE
process.on('SIGINT', async () => {
  try {
    await client?.close();
  } finally {
    process.exit(0);
  }
});
