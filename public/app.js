
// CONFIG
// Ruta relativa: el mismo servidor sirve la web y la API (en local y en Azure)
const API_BASE = '/api';

// Estado
let editingId = null;

// Funciones helpers
const q = (id) => document.getElementById(id);
const val = (id) => (q(id)?.value ?? '').trim();

const toIntOrNull = s =>
  (s && s.trim() !== '' ? parseInt(s, 10) : null);

function toNullIfEmpty(s) {
  if (s == null) return null;
  const t = String(s).trim();
  return t === '' ? null : t;
}

// Funcion para adaptar el _id de mongo a string
function normId(fiesta) {
  if (!fiesta || !fiesta._id) return null;

  if (typeof fiesta._id === 'string') return fiesta._id;

  if (typeof fiesta._id === 'object' && fiesta._id.$oid) {
    return fiesta._id.$oid;
  }

  try {
    return String(fiesta._id);
  } catch {
    return null;
  }
}

// Saca el mensaje de error de una respuesta de la API
async function errorMessage(res) {
  const text = await res.text().catch(() => '');

  try {
    return JSON.parse(text).error || text;
  } catch {
    return text || 'Error de red';
  }
}

// Función para errores y cabeceras
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  if (!res.ok) {
    throw new Error(await errorMessage(res));
  }

  return res.status !== 204 ? res.json() : null;
}

// Funcion para añadir todas las imagenes de azure en el front
async function renderPhotosForFiesta(fiesta, photosWrap) {
  photosWrap.innerHTML = '';

  const hasInlineUrls =
    Array.isArray(fiesta.photos) &&
    fiesta.photos.some(ph => ph && ph.url);

  if (hasInlineUrls) {
    fiesta.photos.forEach(ph => {
      if (!ph?.url) return;

      const img = document.createElement('img');
      img.src = ph.url;
      img.alt = fiesta.nombre || 'foto';

      photosWrap.appendChild(img);
    });

    if (photosWrap.children.length === 0) {
      photosWrap.innerHTML = '<span class="muted">(sin fotos)</span>';
    }

    return;
  }

  const id = normId(fiesta);

  if (id) {
    try {
      const arr = await apiFetch(`/fiestas/${id}/photos`, {
        method: 'GET'
      });

      if (Array.isArray(arr) && arr.length > 0) {
        arr.forEach(ph => {
          if (!ph?.url) return;

          const img = document.createElement('img');
          img.src = ph.url;
          img.alt = fiesta.nombre || 'foto';

          photosWrap.appendChild(img);
        });

        if (photosWrap.children.length > 0) return;
      }

    } catch (e) {
      console.warn('No se pudieron obtener URLs SAS para', id, e);
    }
  }

  photosWrap.innerHTML = '<span class="muted">(sin fotos)</span>';
}

// Función para obtener todo el contenido de la BBDD y crear un listado
async function cargarLista() {
  try {
    const data = await apiFetch('/fiestas', {
      method: 'GET'
    });

    const fiestas = Array.isArray(data)
      ? data
      : (Array.isArray(data?.items) ? data.items : []);

    const list = q('fiestas-list');

    if (!list) return;

    list.innerHTML = '';

    for (const f of fiestas) {
      const li = document.createElement('li');
      li.className = 'fiesta-item';

      const header = document.createElement('div');
      header.className = 'fiesta-header';

      const nombre = f?.nombre || '(sin nombre)';
      const tipoFiesta = f?.tipo_fiesta || '';
      const localizacion = f?.localizacion || '';

      header.textContent =
        `${nombre}${tipoFiesta ? ' – ' + tipoFiesta : ''}${localizacion ? ' – ' + localizacion : ''}`;

      // Acciones
      const actions = document.createElement('div');
      actions.className = 'fiesta-actions';

      const edit = document.createElement('button');
      edit.textContent = 'Editar';
      edit.onclick = () => startEdit(f);

      const del = document.createElement('button');
      del.textContent = 'Eliminar';

      del.onclick = async () => {
        const id = normId(f);

        if (!id) return alert('ID no válido');

        if (!confirm('¿Eliminar esta fiesta?')) return;

        try {
          await apiFetch(`/fiestas/${id}`, {
            method: 'DELETE'
          });

          await cargarLista();

          if (editingId === id) resetForm();

        } catch (e) {
          alert('Error al eliminar: ' + e.message);
        }
      };

      actions.appendChild(edit);
      actions.appendChild(del);

      const photosWrap = document.createElement('div');
      photosWrap.className = 'fiesta-photos';

      await renderPhotosForFiesta(f, photosWrap);

      li.appendChild(header);
      li.appendChild(actions);
      li.appendChild(photosWrap);

      list.appendChild(li);
    }

  } catch (e) {
    console.error(e);
    alert('Error al cargar la lista de fiestas');
  }
}

// Construir el payload JSON para UPDATE (sin fotos)
function buildJsonPayloadFromForm() {
  return {
    nombre: val('nombre'),
    tipo_fiesta: val('tipo_fiesta'),
    localizacion: val('localizacion'),
    fecha: val('fecha') || null,
    descripcion: val('descripcion') || null
  };
}

// Función que envia los datos del formulario y las fotos al backend
async function onSubmitForm(ev) {
  ev.preventDefault();

  const btn = q('upload-button');
  btn.disabled = true;

  try {
    if (!val('nombre') || !val('tipo_fiesta')) {
      alert('Los campos "Nombre" y "Tipo de fiesta" son obligatorios');
      return;
    }

    // MODO EDICIÓN: hacemos PUT /fiestas/:id con JSON (sin fotos)
    if (editingId) {
      const payload = buildJsonPayloadFromForm();

      await apiFetch(`/fiestas/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      alert('Fiesta actualizada');

      await cargarLista();
      resetForm();

      return;
    }

    // MODO CREACIÓN: hacemos POST /fiestas con FormData (datos + fotos)
    const fd = new FormData();

    fd.append('nombre', val('nombre'));
    fd.append('tipo_fiesta', val('tipo_fiesta'));
    fd.append('localizacion', val('localizacion'));
    fd.append('fecha', val('fecha'));
    fd.append('descripcion', val('descripcion'));

    const fileInput = q('fotos');

    if (fileInput.files && fileInput.files.length > 0) {
      for (const f of fileInput.files) {
        fd.append('files', f, f.name);
      }
    }

    const res = await fetch(`${API_BASE}/fiestas`, {
      method: 'POST',
      body: fd
    });

    if (!res.ok) throw new Error(await errorMessage(res));

    alert('Fiesta creada');

    await cargarLista();
    resetForm();

  } catch (e) {
    console.error(e);
    alert('Error al guardar: ' + e.message);

  } finally {
    btn.disabled = false;
  }
}

// Función para resetear el formulario
function resetForm() {
  q('alta_fiesta')?.reset();

  editingId = null;

  q('upload-button').textContent = 'Subir';

  q('cancel-edit').style.display = 'none';

  const title = document.querySelector('#main_content h1');
  if (title) title.textContent = 'Alta de fiestas';
}

// Esto es para rellenar el formulario con los datos del registro a editar
function startEdit(f) {
  const id = normId(f);

  if (!id) return alert('ID no válido');

  editingId = id;

  q('nombre').value = f.nombre || '';
  q('tipo_fiesta').value = f.tipo_fiesta || '';
  q('localizacion').value = f.localizacion || '';

  if (f.fecha) {
    const d = new Date(f.fecha);

    q('fecha').value = isNaN(d.getTime())
      ? ''
      : d.toISOString().slice(0, 10);

  } else {
    q('fecha').value = '';
  }

  q('descripcion').value = f.descripcion || '';

  q('upload-button').textContent = 'Actualizar';

  q('cancel-edit').style.display = 'inline-block';

  const title = document.querySelector('#main_content h1');
  if (title) title.textContent = 'Editar fiesta';

  q('nombre').focus();

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// Arranque
document.addEventListener('DOMContentLoaded', () => {
  cargarLista();

  q('alta_fiesta')?.addEventListener('submit', onSubmitForm);
  q('cancel-edit')?.addEventListener('click', resetForm);
});
