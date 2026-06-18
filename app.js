// Kokopop — Pedidos App
// Estado
let items = [];
let counter = 0;

// Init
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('fecha').value = today;
  addItem();
});

// Items
function addItem(desc = '', qty = 1, price = 0) {
  const id = counter++;
  items.push({ id, desc, qty, price });
  renderItems();
}

function removeItem(id) {
  items = items.filter(i => i.id !== id);
  renderItems();
}

function updateItem(id, field, value) {
  const item = items.find(i => i.id === id);
  if (item) {
    item[field] = field === 'desc' ? value : parseFloat(value) || 0;
    renderItems();
  }
}

function renderItems() {
  const body = document.getElementById('itemsBody');
  body.innerHTML = '';

  items.forEach(item => {
    const rowTotal = item.qty * item.price;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="col-desc">
        <input type="text" value="${esc(item.desc)}" placeholder="Ej: Photocards ENHYPEN, glossy 1 vista"
          onchange="updateItem(${item.id}, 'desc', this.value)">
      </td>
      <td class="col-qty">
        <input type="number" value="${item.qty}" min="1"
          onchange="updateItem(${item.id}, 'qty', this.value)" style="width:58px">
      </td>
      <td class="col-price">
        <input type="number" value="${item.price}" min="0" step="0.5"
          onchange="updateItem(${item.id}, 'price', this.value)" style="width:80px" placeholder="0">
      </td>
      <td class="col-total">$${rowTotal}</td>
      <td class="col-rm">
        <button class="rm-btn" onclick="removeItem(${item.id})" aria-label="Eliminar fila">×</button>
      </td>
    `;
    body.appendChild(tr);
  });

  calcTotals();
}

// Totals
function calcTotals() {
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const envio = parseFloat(document.getElementById('envioMonto').value) || 0;
  const total = subtotal + envio;
  const mitad = Math.round(subtotal / 2);

  document.getElementById('subtotal').textContent = '$' + subtotal;
  document.getElementById('envioDisplay').textContent = '$' + envio;
  document.getElementById('totalGeneral').textContent = '$' + total;
  document.getElementById('primerPago').textContent = '$' + mitad;
  document.getElementById('segundoPago').textContent = '$' + (mitad + envio);
}

function updateEnvio() {
  const val = document.getElementById('envioTipo').value;
  if (val !== 'custom') document.getElementById('envioMonto').value = val;
  calcTotals();
}

// Collect data
function getData() {
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const envio = parseFloat(document.getElementById('envioMonto').value) || 0;
  const total = subtotal + envio;
  const mitad = Math.round(subtotal / 2);

  const rawDate = document.getElementById('fecha').value;
  const fecha = rawDate
    ? new Date(rawDate + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

  return {
    num: document.getElementById('numPedido').value || '—',
    fecha,
    nombre: document.getElementById('nombre').value || 'Cliente',
    ig: document.getElementById('ig').value || '',
    calle: document.getElementById('calle').value || '',
    colonia: document.getElementById('colonia').value || '',
    cp: document.getElementById('cp').value || '',
    ciudad: document.getElementById('ciudad').value || '',
    items: [...items],
    subtotal, envio, total,
    primerPago: mitad,
    segundoPago: mitad + envio,
    diseño: document.getElementById('tipoDiseño').value,
    notas: document.getElementById('notas').value || '',
  };
}

// Generate everything
function generateAll() {
  if (items.length === 0 || items.every(i => !i.desc)) {
    alert('Agrega al menos un producto antes de generar.');
    return;
  }

  const d = getData();
  document.getElementById('dmText').textContent = buildDM(d);
  document.getElementById('fichaPreview').innerHTML = buildFicha(d);
  document.getElementById('outputCard').style.display = 'flex';
  document.getElementById('outputCard').scrollIntoView({ behavior: 'smooth' });
}

// Build DM message
function buildDM(d) {
  const primer = d.nombre.split(' ')[0];
  const itemLines = d.items
    .filter(i => i.desc)
    .map(i => `  • ${i.desc} × ${i.qty} — $${i.qty * i.price}`)
    .join('\n');

  const diseñoNote =
    d.diseño === 'cliente' ? '\nRecuerda enviarme tu diseño para poder empezar la producción.' :
    d.diseño === 'yo' ? '\nYo realizaré el diseño completo para ti desde cero.' : '';

  return `¡Hola ${primer}! Te confirmo tu pedido Kokopop #${d.num}:

PRODUCTOS:
${itemLines}

DESGLOSE DE PAGO:
  Subtotal:  $${d.subtotal} MXN
  Envío:     $${d.envio} MXN
  ─────────────────────────
  TOTAL:     $${d.total} MXN

PAGOS (sistema 50/50):
  1er pago — al confirmar:    $${d.primerPago} MXN
  2do pago — antes de enviar: $${d.segundoPago} MXN
${diseñoNote}
DATOS DE PAGO:
  CLABE / Tarjeta: ___________________
  Titular: Amy

En cuanto reciba el primer pago empiezo con tu pedido.
Cuando esté listo te mando foto de prueba antes de enviarlo.

¿Tienes alguna duda? Con gusto te ayudo :)
@kokopop.mx`;
}

// Build ficha HTML
function buildFicha(d) {
  const dir = [d.calle, d.colonia ? 'Col. ' + d.colonia : '', d.cp, d.ciudad]
    .filter(Boolean).join(', ');

  const rows = d.items
    .filter(i => i.desc)
    .map(i => `
      <tr>
        <td>${esc(i.desc)}</td>
        <td class="center">${i.qty}</td>
        <td class="right">$${i.price} c/u</td>
        <td class="right">$${i.qty * i.price}</td>
      </tr>`).join('');

  return `
    <div class="ficha-header">
      <div class="ficha-brand">KOKO<span>POP</span> 🐱</div>
      <div class="ficha-brand-sub">FANMERCH STORE</div>
      <hr class="ficha-hr" style="margin-top:1rem">
      <div class="ficha-title">FICHA DE PEDIDO</div>
      <hr class="ficha-hr">
    </div>

    <div class="ficha-meta">
      <div><span class="f-label">NO</span><span class="f-val">${esc(d.num)}</span></div>
      <div><span class="f-label">FECHA</span><span class="f-val">${d.fecha.toUpperCase()}</span></div>
      <div><span class="f-label">CELULAR</span><span class="f-val">___________</span></div>
    </div>

    <hr class="ficha-hr-light">
    <div class="ficha-field"><span class="f-label">CLIENTE</span><span class="f-val">${esc(d.nombre.toUpperCase())}</span></div>
    <hr class="ficha-hr-light">
    <div class="ficha-field"><span class="f-label">IG / CONTACTO</span><span class="f-val">${esc(d.ig)}</span></div>
    <hr class="ficha-hr-light">
    <div class="ficha-field"><span class="f-label">DIRECCIÓN</span><span class="f-val">${esc(dir.toUpperCase())}</span></div>

    <table class="ficha-table">
      <thead>
        <tr>
          <th>ITEM</th>
          <th class="center">QTY</th>
          <th class="right">PRECIO</th>
          <th class="right">TOTAL</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="ficha-bottom-grid">
      <div class="ficha-notes-list">
        <span class="f-label">NOTAS</span>
        <p>${esc(d.ig)}</p>
        ${d.notas ? `<p>${esc(d.notas)}</p>` : '<p></p>'}
        <p></p>
      </div>
      <div class="ficha-totals-list">
        <div class="ficha-trow"><span>PRICE</span><span>$${d.subtotal} MXN</span></div>
        <div class="ficha-trow"><span>ENVÍO</span><span>$${d.envio} MXN</span></div>
        <div class="ficha-trow pago"><span>1ER PAGO</span><span>$${d.primerPago} MXN</span></div>
        <div class="ficha-trow pago"><span>2DO PAGO</span><span>$${d.segundoPago} MXN</span></div>
        <div class="ficha-trow grand"><span>GRAND TOTAL</span><span>$${d.total} MXN</span></div>
      </div>
    </div>

    <div class="ficha-foot">
      <span>Made to feel</span>
      <span>771 794 8519</span>
      <span>@kokopop.mx</span>
    </div>
  `;
}

// Tabs
function switchTab(tab, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('dmPanel').style.display = tab === 'dm' ? 'block' : 'none';
  document.getElementById('fichaPanel').style.display = tab === 'ficha' ? 'block' : 'none';
}

// Copy
function copyText(id, btn) {
  const text = document.getElementById(id).textContent;
  navigator.clipboard.writeText(text).then(() => {
    const orig = btn.textContent;
    btn.textContent = '✓ Copiado';
    setTimeout(() => btn.textContent = orig, 2000);
  });
}

// Print
function printFicha() {
  window.print();
}

// Utils
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
