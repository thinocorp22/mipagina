let todosLosArticulos = [];

const vistaLista = document.getElementById('vista-lista');
const vistaDetalle = document.getElementById('vista-detalle');
const botonesCat = document.querySelectorAll('.pill');

async function cargarBlog() {
  try {
    const resp = await fetch('./articulos.json');
    todosLosArticulos = await resp.json();
    renderizarLista('Todas');
  } catch (err) {
    vistaLista.innerHTML = '<p>No se pudieron cargar los artículos en este momento.</p>';
  }
}

function renderizarLista(categoria) {
  vistaDetalle.classList.add('oculto');
  vistaLista.classList.remove('oculto');

  const filtrados = categoria === 'Todas'
    ? todosLosArticulos
    : todosLosArticulos.filter(art => art.categoria === categoria);

  vistaLista.innerHTML = filtrados.map(art => `
    <article class="tarjeta" onclick="abrirArticulo('${art.id}')">
      <div class="tarjeta-meta">
        <span class="badge">${art.categoria}</span>
        <time>${art.fecha}</time>
      </div>
      <h2>${art.titulo}</h2>
      <p>${art.resumen}</p>
    </article>
  `).join('');
}

function abrirArticulo(id) {
  const art = todosLosArticulos.find(a => a.id === id);
  if (!art) return;

  document.getElementById('detalle-categoria').textContent = art.categoria;
  document.getElementById('detalle-fecha').textContent = art.fecha;
  document.getElementById('detalle-titulo').textContent = art.titulo;
  document.getElementById('detalle-cuerpo').innerHTML = art.contenido
    .split('\n\n')
    .map(parrafo => `<p>${parrafo}</p>`)
    .join('');

  vistaLista.classList.add('oculto');
  vistaDetalle.classList.remove('oculto');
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
  renderizarLista(activa);
});

cargarBlog();
