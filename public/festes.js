// Página pública: muestra las fiestas creadas desde backend.html
//   Festes.html          -> listado con buscador y filtros
//   Festes.html?id=XXXX  -> ficha de una fiesta

const el = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

let festes = [];

// Quita acentos y mayúsculas para que "arta" encuentre "Artà"
const normalitza = (s) =>
  String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// La fecha se guarda a medianoche UTC: se muestra en UTC para que no cambie de día
function formatData(fecha) {
  if (!fecha) return 'Data per confirmar';

  return new Date(fecha).toLocaleDateString('ca-ES', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
}

// Se usa siempre textContent, nunca innerHTML: el texto viene de un formulario
function crea(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function creaFoto(foto, alt) {
  const img = crea('img', 'foto_festa');
  img.src = foto.url;
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

function mostraMissatge(text) {
  el('missatge').textContent = text;
  el('missatge').hidden = !text;
}

// LISTADO
function creaTargeta(f) {
  const card = crea('article', 'ficha');

  if (f.photos?.length) card.append(creaFoto(f.photos[0], f.nombre));

  card.append(
    crea('span', 'badge', f.tipo_fiesta),
    crea('h2', '', f.nombre),
    crea('p', 'etiqueta', formatData(f.fecha))
  );

  if (f.localizacion) card.append(crea('p', 'nota', f.localizacion));

  const peu = crea('div', 'ficha-peu');
  const link = crea('a', 'boton verde', 'Veure la festa →');
  link.href = `Festes.html?id=${encodeURIComponent(f._id)}`;
  link.setAttribute('aria-label', `Veure la festa: ${f.nombre}`);
  peu.append(link);
  card.append(peu);

  return card;
}

// Primero las próximas (de más cercana a más lejana), luego las pasadas y al final las que no tienen fecha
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

  el('total').textContent = visibles.length === 1 ? '1 festa' : `${visibles.length} festes`;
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

  // Permite llegar con la búsqueda o el tipo desde la portada: Festes.html?cerca=palma&tipus=...
  el('cerca').value = params.get('cerca') || '';
  const tipusParam = params.get('tipus') || '';
  if (tipusParam && tipus.includes(tipusParam)) {
    el('tipus').value = tipusParam;
  }

  el('filtres').addEventListener('input', pintaLlistat);
  el('filtres').addEventListener('submit', (ev) => ev.preventDefault());

  el('vista-llistat').hidden = false;
  pintaLlistat();
}

// FICHA
function pintaDetall(f) {
  if (!f) return mostraMissatge('No hem trobat aquesta festa. Pot ser que s’hagi eliminat.');

  document.title = `${f.nombre} | Sa Festa`;

  el('d-ruta').textContent = f.localizacion ? ` / ${f.localizacion}` : '';
  el('d-nom').textContent = f.nombre;
  el('d-tipus').textContent = f.tipo_fiesta;
  el('d-data').textContent = formatData(f.fecha);
  el('d-lloc').textContent = f.localizacion || 'Per confirmar';

  el('d-mapa').hidden = !f.localizacion;
  el('d-mapa').href = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(`${f.localizacion}, Mallorca`);

  el('d-tradicio').hidden = !f.descripcion;
  el('d-descripcio').textContent = f.descripcion || '';

  const [principal, ...altres] = f.photos || [];

  el('d-foto').hidden = !principal;
  if (principal) el('d-foto').append(creaFoto(principal, f.nombre));

  el('d-galeria').hidden = !altres.length;
  el('d-fotos').append(...altres.map((p, i) => creaFoto(p, `${f.nombre}, foto ${i + 2}`)));

  el('vista-detall').hidden = false;
  mostraMissatge('');
}

// ARRANQUE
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
