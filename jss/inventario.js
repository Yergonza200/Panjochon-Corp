// 1. Pega aquí tus credenciales de Supabase (Project Settings -> API)
const SUPABASE_URL = '[https://kazmqdbncstlnndhyczy.supabase.co](https://kazmqdbncstlnndhyczy.supabase.co)';
const SUPABASE_ANON_KEY = 'sb_publishable_VFAeCiJtcdVDnXvzs9ai4g_zClFIHgW';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Referencias del DOM
const form = document.getElementById('form-inventario');
const tablaBody = document.getElementById('tabla-inventario');
const inputId = document.getElementById('producto-id');
const inputNombre = document.getElementById('nombre_pan');
const inputCategoria = document.getElementById('categoria');
const inputPrecio = document.getElementById('precio');
const inputStock = document.getElementById('stock');
const btnSubmit = document.getElementById('btn-submit');
const btnCancelar = document.getElementById('btn-cancelar');

// 2. LEER (Cargar productos desde Supabase)
async function cargarInventario() {
    const { data, error } = await supabaseClient
        .from('inventario')
        .select('*')
        .order('id', { ascending: false });

    if (error) {
        console.error('Error al cargar:', error);
        tablaBody.innerHTML = `<tr><td colspan="7" style="color:red;">Error al conectar con Supabase: ${error.message}</td></tr>`;
        return;
    }

    tablaBody.innerHTML = '';
    data.forEach(item => {
        const fecha = new Date(item.fecha_actualizacion).toLocaleString('es-MX');
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.id}</td>
            <td><strong>${item.nombre_pan}</strong></td>
            <td>${item.categoria}</td>
            <td>$${Number(item.precio).toFixed(2)}</td>
            <td>${item.stock} piezas</td>
            <td>${fecha}</td>
            <td>
                <button class="btn-crud btn-editar" onclick="prepararEdicion(${item.id}, '${item.nombre_pan.replace(/'/g, "\\'")}', '${item.categoria}', ${item.precio}, ${item.stock})">Editar</button>
                <button class="btn-crud btn-eliminar" onclick="eliminarProducto(${item.id})">Eliminar</button>
            </td>
        `;
        tablaBody.appendChild(tr);
    });
}

// 3. CREAR O ACTUALIZAR
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datosProducto = {
        nombre_pan: inputNombre.value,
        categoria: inputCategoria.value,
        precio: parseFloat(inputPrecio.value),
        stock: parseInt(inputStock.value),
        fecha_actualizacion: new Date().toISOString()
    };

    const id = inputId.value;

    if (id) {
        // Actualizar registro existente
        const { error } = await supabaseClient
            .from('inventario')
            .update(datosProducto)
            .eq('id', id);

        if (error) alert('Error al actualizar: ' + error.message);
    } else {
        // Insertar nuevo registro
        const { error } = await supabaseClient
            .from('inventario')
            .insert([datosProducto]);

        if (error) alert('Error al agregar: ' + error.message);
    }

    resetearFormulario();
    cargarInventario();
});

// 4. PREPARAR EDICIÓN
window.prepararEdicion = (id, nombre, categoria, precio, stock) => {
    inputId.value = id;
    inputNombre.value = nombre;
    inputCategoria.value = categoria;
    inputPrecio.value = precio;
    inputStock.value = stock;

    btnSubmit.textContent = 'Actualizar Producto';
    btnSubmit.classList.remove('btn-guardar');
    btnSubmit.classList.add('btn-editar');
    btnCancelar.style.display = 'inline-block';
};

// 5. ELIMINAR
window.eliminarProducto = async (id) => {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) return;

    const { error } = await supabaseClient
        .from('inventario')
        .delete()
        .eq('id', id);

    if (error) {
        alert('Error al eliminar: ' + error.message);
    } else {
        cargarInventario();
    }
};

function resetearFormulario() {
    form.reset();
    inputId.value = '';
    btnSubmit.textContent = 'Agregar al Inventario';
    btnSubmit.classList.remove('btn-editar');
    btnSubmit.classList.add('btn-guardar');
    btnCancelar.style.display = 'none';
}

btnCancelar.addEventListener('click', resetearFormulario);

// Iniciar al cargar la página
cargarInventario();
