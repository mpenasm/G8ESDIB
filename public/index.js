// Página de inicio dinámica: carga las fiestas reales desde /api/fiestas (MongoDB + Azure Blob)

const el = (id) => document.getElementById(id);

function formatData(fecha) {
  if (!fecha) return 'Data per confirmar';
  return new Date(fecha).toLocaleDateString('ca-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

function crea(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function creaFoto(foto, alt) {
  const img = crea('img', 'card-festa-img');
  img.src = typeof foto === 'string' ? foto : (foto?.url || 'imagenes/imagen_soporte.jpg');
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}

function creaTargeta(f) {
  const card = crea('article', 'card-festa');

  if (f.photos?.length) {
    card.append(creaFoto(f.photos[0], f.nombre));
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
  if (!a.fecha) return (a.nombre || '').localeCompare(b.nombre || '', 'ca');

  return grup(a) === 0
    ? a.fecha.localeCompare(b.fecha)
    : b.fecha.localeCompare(a.fecha);
}

function pintaMesActual() {
  const node = el('eyebrow-mes-text');
  if (!node) return;
  const ara = new Date();
  const mes = ara.toLocaleDateString('ca-ES', { month: 'long', year: 'numeric' });
  const capitalitzat = mes.charAt(0).toUpperCase() + mes.slice(1);
  node.textContent = `Aquest mes · ${capitalitzat}`;
}

async function inicia() {
  pintaMesActual();

  const gridDestacades = el('grid-destacades');
  const estatDestacades = el('estat-destacades');
  const seccioProperes = el('seccio-properes');
  const gridProperes = el('grid-properes');

  try {
    const res = await fetch('/api/fiestas');
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const festes = await res.json();

    if (!Array.isArray(festes) || festes.length === 0) {
      gridDestacades.replaceChildren();
      estatDestacades.textContent = 'Encara no hi ha cap festa publicada a la base de dades.';
      estatDestacades.hidden = false;
      seccioProperes.hidden = true;
      return;
    }

    const ordenades = [...festes].sort(comparaProperes);
    const destacades = ordenades.slice(0, 3);
    const properes = ordenades.slice(3, 6);

    estatDestacades.hidden = true;
    gridDestacades.replaceChildren(...destacades.map(creaTargeta));

    if (properes.length > 0) {
      gridProperes.replaceChildren(...properes.map(creaTargeta));
      seccioProperes.hidden = false;
    } else {
      seccioProperes.hidden = true;
    }
  } catch (err) {
    console.error(err);
    gridDestacades.replaceChildren();
    estatDestacades.textContent = 'No s’han pogut carregar les festes des del servidor. Torna-ho a provar d’aquí a una estona.';
    estatDestacades.hidden = false;
    seccioProperes.hidden = true;
  }
}

inicia();
