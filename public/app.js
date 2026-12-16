// CONFIG
// Ruta relativa: el mismo servidor sirve la web y la API (en local y en Azure)
const API_BASE = '/api';

// Estado
let editingId = null;
let allFiestas = [];

// Funciones helpers
const q = (id) => document.getElementById(id);
const val = (id) => (q(id)?.value ?? '').trim();

const normalitza = (s) =>
  String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function formatData(fecha) {
  if (!fecha) return 'Sense data';
  const d = new Date(fecha);
  if (isNaN(d.getTime())) return 'Sense data';
  return d.toLocaleDateString('ca-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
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

// Funcion para añadir las imagenes de azure en la tarjeta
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
      img.loading = 'lazy';

      photosWrap.appendChild(img);
    });

    if (photosWrap.children.length > 0) return;
  }

  const id = normId(fiesta);

  if (id) {
    try {
      const arr = await apiFetch(`/fiestas/${id}/photos`, { method: 'GET' });

      if (Array.isArray(arr) && arr.length > 0) {
        arr.forEach(ph => {
          if (!ph?.url) return;

          const img = document.createElement('img');
          img.src = ph.url;
          img.alt = fiesta.nombre || 'foto';
          img.loading = 'lazy';

          photosWrap.appendChild(img);
        });

        if (photosWrap.children.length > 0) return;
      }
    } catch (e) {
      console.warn('No se pudieron obtener URLs SAS para', id, e);
    }
  }

  const empty = document.createElement('div');
  empty.className = 'sense-foto';
  empty.textContent = 'Sin foto';
  photosWrap.appendChild(empty);
}

// Pinta la lista filtrada en tarjetas limpias
async function renderLista() {
  const list = q('fiestas-list');
  const countEl = q('fiestas-count');
  const emptyEl = q('fiestas-empty');
  if (!list) return;

  const filtro = normalitza(q('admin-filtro')?.value?.trim() || '');
  const visibles = filtro
    ? allFiestas.filter(f =>
        normalitza(`${f.nombre || ''} ${f.tipo_fiesta || ''} ${f.localizacion || ''}`).includes(filtro)
      )
    : allFiestas;

  if (countEl) countEl.textContent = String(visibles.length);
  if (emptyEl) emptyEl.hidden = visibles.length > 0;

  list.innerHTML = '';

  for (const f of visibles) {
    const id = normId(f);
    const li = document.createElement('li');
    li.className = 'fiesta-item' + (editingId && editingId === id ? ' editant' : '');

    // 1) Miniatura(s)
    const photosWrap = document.createElement('div');
    photosWrap.className = 'fiesta-photos';

    // 2) Información central
    const info = document.createElement('div');
    info.className = 'fiesta-info';

    const metaTop = document.createElement('div');
    metaTop.className = 'fiesta-meta-top';

    if (f.tipo_fiesta) {
      const badge = document.createElement('span');
      badge.className = 'badge' + (f.tipo_fiesta === 'Foguerons i dimonis' ? ' badge-vermell' : '');
      badge.textContent = f.tipo_fiesta;
      metaTop.appendChild(badge);
    }

    const dataSpan = document.createElement('span');
    dataSpan.className = 'fiesta-data';
    dataSpan.textContent = formatData(f.fecha);
    metaTop.appendChild(dataSpan);

    const title = document.createElement('h3');
    title.className = 'fiesta-titol';
    title.textContent = f.nombre || '(sin nombre)';

    info.append(metaTop, title);

    if (f.localizacion) {
      const loc = document.createElement('p');
      loc.className = 'fiesta-lloc';
      loc.textContent = f.localizacion;
      info.appendChild(loc);
    }

    if (f.descripcion) {
      const desc = document.createElement('p');
      desc.className = 'fiesta-desc';
      desc.textContent = f.descripcion;
      info.appendChild(desc);
    }

    // 3) Acciones a la derecha
    const actions = document.createElement('div');
    actions.className = 'fiesta-actions';

    if (id) {
      const ver = document.createElement('a');
      ver.className = 'btn-mini';
      ver.href = `Festes.html?id=${encodeURIComponent(id)}`;
      ver.textContent = 'Ver ficha';
      actions.appendChild(ver);
    }

    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'btn-mini btn-mini-editar';
    edit.textContent = 'Editar';
    edit.onclick = () => startEdit(f);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn-mini btn-mini-eliminar';
    del.textContent = 'Eliminar';
    del.onclick = async () => {
      if (!id) return alert('ID no válido');
      if (!confirm(`¿Eliminar "${f.nombre || 'esta fiesta'}"?`)) return;

      try {
        await apiFetch(`/fiestas/${id}`, { method: 'DELETE' });
        await cargarLista();
        if (editingId === id) resetForm();
      } catch (e) {
        alert('Error al eliminar: ' + e.message);
      }
    };

    actions.append(edit, del);
    li.append(photosWrap, info, actions);
    list.appendChild(li);

    renderPhotosForFiesta(f, photosWrap);
  }
}

// Función para obtener todo el contenido de la BBDD y crear un listado
async function cargarLista() {
  try {
    const data = await apiFetch('/fiestas', { method: 'GET' });
    allFiestas = Array.isArray(data)
      ? data
      : (Array.isArray(data?.items) ? data.items : []);
    await renderLista();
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

  q('upload-button').textContent = 'Subir fiesta';
  q('cancel-edit').style.display = 'none';

  const heading = q('form-heading');
  if (heading) heading.textContent = 'Alta de festa';

  renderLista();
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
    q('fecha').value = isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
  } else {
    q('fecha').value = '';
  }

  q('descripcion').value = f.descripcion || '';

  q('upload-button').textContent = 'Actualizar fiesta';
  q('cancel-edit').style.display = 'inline-flex';

  const heading = q('form-heading');
  if (heading) heading.textContent = `Editando: ${f.nombre || 'fiesta'}`;

  renderLista();
  q('nombre').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Arranque
document.addEventListener('DOMContentLoaded', () => {
  cargarLista();
  q('alta_fiesta')?.addEventListener('submit', onSubmitForm);
  q('cancel-edit')?.addEventListener('click', resetForm);
  q('admin-filtro')?.addEventListener('input', renderLista);
});
