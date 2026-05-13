let chartEstados = null;
let chartServicios = null;

document.addEventListener('DOMContentLoaded', () => {
    cargarDashboard();
    setInterval(cargarDashboard, 30000);
});

function cargarDashboard() {
    Promise.all([
        axios.get(`${DASHBOARD_API_URL}/resumen`),
        axios.get(`${DASHBOARD_API_URL}/citas/estado`),
        axios.get(`${DASHBOARD_API_URL}/servicios/top`),
        axios.get(`${DASHBOARD_API_URL}/barberos/ranking`)
    ])
    .then(([resumen, estados, servicios, barberos]) => {
        renderResumen(resumen.data);
        renderChartEstados(estados.data);
        renderChartServicios(servicios.data);
        renderTablaBarberos(barberos.data);
        actualizarTimestamp();
    })
    .catch(error => {
        console.error('Error cargando dashboard:', error);
        Swal.fire({
            title: 'Error',
            text: 'No se pudo cargar el dashboard. Verifica que barber-service y barber-dashboard-service estén corriendo.',
            icon: 'error',
            confirmButtonText: 'Aceptar'
        });
    });
}

function actualizarTimestamp() {
    const el = document.getElementById('ultima-actualizacion');
    if (el) el.textContent = 'Actualizado: ' + new Date().toLocaleTimeString('es-PE');
}

function renderResumen(r) {
    document.getElementById('totalClientes').textContent = r.totalClientes;
    document.getElementById('totalBarberos').textContent = r.totalBarberos;
    document.getElementById('totalServicios').textContent = r.totalServicios;
    document.getElementById('totalCitas').textContent = r.totalCitas;
    document.getElementById('citasPendientes').textContent = r.citasPendientes;
    document.getElementById('citasCompletadas').textContent = r.citasCompletadas;
    document.getElementById('ingresoTotal').textContent = `S/. ${r.ingresoTotal.toFixed(2)}`;
}

function renderChartEstados(data) {
    if (chartEstados) {
        chartEstados.destroy();
        chartEstados = null;
    }
    const ctx = document.getElementById('chartEstados').getContext('2d');
    chartEstados = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(e => e.estado),
            datasets: [{
                label: 'Cantidad de citas',
                data: data.map(e => e.cantidad),
                backgroundColor: ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6c757d']
            }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
        }
    });
}

function renderChartServicios(data) {
    if (chartServicios) {
        chartServicios.destroy();
        chartServicios = null;
    }
    const top = data.slice(0, 6);
    const ctx = document.getElementById('chartServicios').getContext('2d');
    chartServicios = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: top.map(s => s.nombre),
            datasets: [{
                data: top.map(s => s.cantidadCitas),
                backgroundColor: ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6610f2', '#20c997']
            }]
        },
        options: { responsive: true }
    });
}

function renderTablaBarberos(barberos) {
    const tbody = document.querySelector('#tablaBarberos tbody');
    tbody.innerHTML = '';
    barberos.forEach((b, i) => {
        const row = document.createElement('tr');
        const badge = b.disponible
            ? '<span class="badge bg-success">Sí</span>'
            : '<span class="badge bg-secondary">No</span>';
        row.innerHTML = `
            <td>${i + 1}</td>
            <td>${b.nombre}</td>
            <td>${badge}</td>
            <td>${b.cantidadCitas}</td>
            <td>${b.citasCompletadas}</td>
        `;
        tbody.appendChild(row);
    });
}
