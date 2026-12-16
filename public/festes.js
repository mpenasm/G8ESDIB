// Página pública: muestra las fiestas creadas desde backend.html
//   Festes.html          -> listado con buscador y filtros
//   Festes.html?id=XXXX  -> ficha de una fiesta

const el = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

let festes = [];

const normalitza = (s) =>
  String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function formatData(fecha) {
  if (!fecha) return 'Data per confirmar';

  return new Date(fecha).toLocaleDateString('ca-ES', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
}

function crea(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function creaFoto(foto, alt, cls = 'card-festa-img') {
  const img = crea('img', cls);
  img.src = typeof foto === 'string' ? foto : (foto?.url || 'imagenes/imagen_soporte.jpg');
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

function mostraMissatge(text) {
  el('missatge').textContent = text;
  el('missatge').hidden = !text;
}

// Tarjeta fiel a Figma Festes · Web (foto edge-to-edge + cuerpo blanco)
function creaTargeta(f) {
  const card = crea('article', 'card-festa');

  if (f.photos?.length) {
    card.append(creaFoto(f.photos[0], f.nombre, 'card-festa-img'));
  } else {
    const fallback = crea('img', 'card-festa-img');
    fallback.src = 'imagenes/imagen_soporte.jpg';
    fallback.alt = f.nombre;
    fallback.loading = 'lazy';
    card.append(fallback);
  }

  const body = crea('div', 'card-festa-body');
  const metaTxt = [f.tipo_fiesta, f.localizacion].filter(Boolean).join(' · ');

  body.append(
    crea('p', 'card-festa-meta', metaTxt),
    crea('h2', '', f.nombre),
    crea('p', 'card-festa-linia', formatData(f.fecha)),
    crea('span', 'badge badge-vora', f.fecha ? 'Data publicada' : 'Període habitual')
  );

  if (f.localizacion) {
    body.append(crea('p', 'card-festa-meta', f.localizacion));
  }

  const link = crea('a', 'card-festa-link', 'Veure la festa →');
  link.href = `Festes.html?id=${encodeURIComponent(f._id)}`;
  link.setAttribute('aria-label', `Veure la festa: ${f.nombre}`);
  body.append(link);

  card.append(body);
  return card;
}

function comparaProperes(a, b) {
  const avui = new Date().toISOString().slice(0, 10);
  const grup = (f) => (!f.fecha ? 2 : f.fecha.slice(0, 10) >= avui ? 0 : 1);
  const diferencia = grup(a) - grup(b);

  if (diferencia) return diferencia;
  if (!a.fecha) return a.nombre.localeCompare(b.nombre, 'ca');

  return grup(a) === 0
    ? a.fecha.localeCompare(b.fecha)
    : b.fecha.localeCompare(a.fecha);
}

function pintaLlistat() {
  const text = normalitza(el('cerca').value.trim());
  const tipus = el('tipus').value;

  const visibles = festes
    .filter(f => !tipus || f.tipo_fiesta === tipus)
    .filter(f => normalitza(`${f.nombre} ${f.localizacion || ''}`).includes(text))
    .sort(el('ordre').value === 'nom'
      ? (a, b) => a.nombre.localeCompare(b.nombre, 'ca')
      : comparaProperes);

  el('total').textContent = String(visibles.length);
  el('resultats').replaceChildren(...visibles.map(creaTargeta));

  mostraMissatge(
    visibles.length ? ''
      : festes.length ? 'No hi ha cap festa amb aquests filtres.'
        : 'Encara no hi ha cap festa publicada.'
  );
}

function iniciaLlistat() {
  const tipus = [...new Set(festes.map(f => f.tipo_fiesta))].sort((a, b) => a.localeCompare(b, 'ca'));
  el('tipus').append(...tipus.map(t => new Option(t, t)));

  el('cerca').value = params.get('cerca') || '';
  const tipusParam = params.get('tipus') || '';
  if (tipusParam && tipus.includes(tipusParam)) {
    el('tipus').value = tipusParam;
  }

  el('filtres').addEventListener('input', pintaLlistat);
  el('filtres').addEventListener('submit', (ev) => {
    ev.preventDefault();
    pintaLlistat();
  });

  el('vista-llistat').hidden = false;
  pintaLlistat();
}

// FICHA DETALLE (fiel a Figma Detall de festa · Web)
function pintaDetall(f) {
  if (!f) return mostraMissatge('No hem trobat aquesta festa. Pot ser que s’hagi eliminat.');

  document.title = `${f.nombre} | Sa Festa`;

  el('d-ruta').textContent = ` › ${f.nombre}`;
  el('d-nom').textContent = f.nombre;
  el('d-tipus').textContent = f.tipo_fiesta;
  if (el('d-poble-top')) el('d-poble-top').textContent = f.localizacion ? `· ${f.localizacion}` : '';

  const dataFmt = formatData(f.fecha);
  el('d-data').textContent = dataFmt;
  if (el('d-data-aside')) el('d-data-aside').textContent = dataFmt;
  if (el('d-estat-badge')) el('d-estat-badge').textContent = f.fecha ? 'Data confirmada' : 'Data pendent';
  el('d-lloc').textContent = f.localizacion || 'Per confirmar';
  if (el('d-tipus-aside')) el('d-tipus-aside').textContent = f.tipo_fiesta;

  el('d-mapa').hidden = !f.localizacion;
  el('d-mapa').href = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(`${f.localizacion}, Mallorca`);

  el('d-tradicio').hidden = !f.descripcion;
  el('d-descripcio').textContent = f.descripcion || '';

  const [principal, ...altres] = f.photos || [];
  el('d-foto').replaceChildren();
  if (principal) {
    el('d-foto').append(creaFoto(principal, f.nombre, ''));
  } else {
    const fb = crea('img', '');
    fb.src = 'imagenes/imagen_soporte.jpg';
    fb.alt = f.nombre;
    el('d-foto').append(fb);
  }

  el('d-galeria').hidden = !altres.length;
  el('d-fotos').replaceChildren(...altres.map((p, i) => creaFoto(p, `${f.nombre}, foto ${i + 2}`, 'foto_festa')));

  el('vista-detall').hidden = false;
  mostraMissatge('');
}

async function inicia() {
  try {
    const res = await fetch('/api/fiestas');
    if (!res.ok) throw new Error(`Error ${res.status}`);
    festes = await res.json();
  } catch (e) {
    console.error(e);
    return mostraMissatge('No s’han pogut carregar les festes. Torna-ho a provar d’aquí a una estona.');
  }

  const id = params.get('id');
  if (id) pintaDetall(festes.find(f => f._id === id));
  else iniciaLlistat();
}

inicia();
