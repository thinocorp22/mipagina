let todosLosArticulos = [];

const vistaLista = document.getElementById('vista-lista');
const vistaDetalle = document.getElementById('vista-detalle');
const botonesCat = document.querySelectorAll('.pill');

async function cargarBlog() {
  try {
    const resp = await fetch('./articulos.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    const datos = await resp.json();
    if (!Array.isArray(datos)) throw new Error('Formato de artículos inválido');

    todosLosArticulos = datos.filter(esArticuloValido);
    renderizarLista('Todas');

    const coincidencia = /^#articulo=(.+)$/.exec(location.hash);
    if (coincidencia) abrirArticulo(decodeURIComponent(coincidencia[1]));
  } catch (err) {
    vistaLista.replaceChildren();
    const mensaje = document.createElement('p');
    mensaje.textContent = 'No se pudieron cargar los artículos en este momento.';
    mensaje.setAttribute('role', 'status');
    vistaLista.appendChild(mensaje);
  }
}

function esArticuloValido(articulo) {
  return articulo &&
    typeof articulo.id === 'string' &&
    typeof articulo.titulo === 'string' &&
    typeof articulo.categoria === 'string' &&
    typeof articulo.fecha === 'string' &&
    typeof articulo.resumen === 'string' &&
    typeof articulo.contenido === 'string';
}

function renderizarLista(categoria) {
  vistaDetalle.classList.add('oculto');
  vistaLista.classList.remove('oculto');

  const filtrados = categoria === 'Todas'
    ? todosLosArticulos
    : todosLosArticulos.filter(art => art.categoria === categoria);

  vistaLista.replaceChildren();

  if (!filtrados.length) {
    const mensaje = document.createElement('p');
    mensaje.textContent = 'No hay artículos en esta categoría.';
    vistaLista.appendChild(mensaje);
    return;
  }

  filtrados.forEach(art => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta';

    const meta = document.createElement('div');
    meta.className = 'tarjeta-meta';

    const categoriaTexto = document.createElement('span');
    categoriaTexto.className = 'badge';
    categoriaTexto.textContent = art.categoria;

    const fecha = document.createElement('time');
    fecha.dateTime = art.fecha;
    fecha.textContent = art.fecha;

    const titulo = document.createElement('h2');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'tarjeta-boton';
    boton.textContent = art.titulo;
    boton.addEventListener('click', () => abrirArticulo(art.id));
    titulo.appendChild(boton);

    const resumen = document.createElement('p');
    resumen.textContent = art.resumen;

    meta.append(categoriaTexto, fecha);
    tarjeta.append(meta, titulo, resumen);
    vistaLista.appendChild(tarjeta);
  });
}

function abrirArticulo(id) {
  const art = todosLosArticulos.find(a => a.id === id);
  if (!art) return;

  document.getElementById('detalle-categoria').textContent = art.categoria;
  document.getElementById('detalle-fecha').textContent = art.fecha;
  document.getElementById('detalle-titulo').textContent = art.titulo;

  const cuerpo = document.getElementById('detalle-cuerpo');
  cuerpo.replaceChildren();
  art.contenido.split(/\n{2,}/).forEach(texto => {
    const parrafo = document.createElement('p');
    parrafo.textContent = texto;
    cuerpo.appendChild(parrafo);
  });

  vistaLista.classList.add('oculto');
  vistaDetalle.classList.remove('oculto');
  history.replaceState(null, '', `#articulo=${encodeURIComponent(art.id)}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

botonesCat.forEach(btn => {
  btn.addEventListener('click', () => {
    botonesCat.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderizarLista(btn.dataset.cat);
  });
});

document.getElementById('btn-volver').addEventListener('click', () => {
  const activa = document.querySelector('.pill.active')?.dataset.cat || 'Todas';
  history.replaceState(null, '', location.pathname);
  renderizarLista(activa);
});

cargarBlog();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // La aplicación sigue disponible sin soporte offline.
    });
  });
}
