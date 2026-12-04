// =====================================================================
// mision.js — Lógica JavaScript del Portal Misión Espacial
// =====================================================================


// =====================================================================
// RETO 1 — Registro automático de tripulación (array bidimensional + for)
// =====================================================================

// 1. Seleccionamos el <tbody> de la tabla de tripulación
const cuerpoTabla = document.querySelector('.tabla-datos tbody');

// 2. Array bidimensional: 4 astronautas con sus 5 datos cada uno
const tripulacion = [
    ['Yuri', 'Gagarin', 'Baikonur', 'Piloto Cosmonauta', 'Vostok 1'],
    ['Sally', 'Ride', 'Houston', 'Especialista de Misión', 'STS-7'],
    ['Pedro', 'Duque', 'Centro Europeo de Astronautas', 'Ingeniero Aeronáutico', 'STS-95'],
    ['Christina', 'Koch', 'Houston / EEI', 'Ingeniera Eléctrica', 'Expedición 59']
];

// 3. Ciclo externo: recorre cada astronauta
for (let i = 0; i < tripulacion.length; i++) {
    // 4. Creamos la fila y guardamos los datos del astronauta actual
    const fila = document.createElement('tr');
    const astronauta = tripulacion[i];

    // 5. Ciclo interno: recorre los 5 campos del astronauta
    for (let j = 0; j < astronauta.length; j++) {
        // 6. Creamos la celda, le ponemos el texto y la metemos en la fila
        const celda = document.createElement('td');
        celda.textContent = astronauta[j];
        fila.appendChild(celda);
    }

    // 7. Con la fila completa, la añadimos al final del <tbody>
    cuerpoTabla.appendChild(fila);
}


// =====================================================================
// RETO 2 — Diccionarios de pesos (Map) y función calcularCarga
// =====================================================================

// 1. Seleccionamos el formulario y el input del código
const formulario = document.querySelector('form');
const inputCodigo = document.querySelector('#codigo-astronauta');

// 2. Map con el peso de cada combustible (kg)
const pesosCombustible = new Map();
pesosCombustible.set('ionizado', 120);
pesosCombustible.set('hidrogeno', 90);
pesosCombustible.set('nuclear', 210);

// 3. Map con el peso de cada equipamiento (kg)
const pesosEquipamiento = new Map();
pesosEquipamiento.set('casco', 8);
pesosEquipamiento.set('guantes', 3);
pesosEquipamiento.set('propulsor', 25);

// 4. Contenedor de mensajes al final del formulario
const feedbackBox = document.createElement('div');
formulario.appendChild(feedbackBox);

// 5. Función que calcula el peso total de la carga
function calcularCarga(combustible, listaEquipamiento) {
    // 6. Acumulador
    let total = 0;

    // 7. Sumamos el peso del combustible si existe en el Map
    if (pesosCombustible.has(combustible)) {
        total = total + pesosCombustible.get(combustible);
    }

    // 8. Sumamos el peso de cada equipamiento elegido
    for (let i = 0; i < listaEquipamiento.length; i++) {
        if (pesosEquipamiento.has(listaEquipamiento[i])) {
            total = total + pesosEquipamiento.get(listaEquipamiento[i]);
        }
    }

    // 9. Devolvemos el resultado
    return total;
}


// =====================================================================
// RETO 3 — Validación y resumen del registro de astronauta
// =====================================================================

// 1. Escuchamos el envío del formulario
formulario.addEventListener('submit', function (evento) {
    // 2. Evitamos que la página se recargue y limpiamos mensajes previos
    evento.preventDefault();
    feedbackBox.textContent = '';
    feedbackBox.classList.remove('mensaje-error');
    feedbackBox.classList.remove('panel-estado-mision');

    // 3. Leemos el código sin espacios al principio ni al final
    const codigo = inputCodigo.value.trim();

    // 4. Validación: mínimo 4 caracteres
    if (codigo.length < 4) {
        feedbackBox.textContent = 'Error: el código de astronauta debe tener al menos 4 caracteres.';
        feedbackBox.classList.add('mensaje-error');
        inputCodigo.focus();
        return;
    }

    // 5. Combustible seleccionado (por defecto 'ionizado')
    const radioMarcado = document.querySelector('input[name="combustible"]:checked');
    let combustibleElegido = 'ionizado';
    if (radioMarcado) {
        combustibleElegido = radioMarcado.value;
    }

    // 6. Equipamiento marcado → lo guardamos en un array
    const casillasMarcadas = document.querySelectorAll('input[name="equipamiento[]"]:checked');
    const equipamientoElegido = [];
    for (let i = 0; i < casillasMarcadas.length; i++) {
        equipamientoElegido.push(casillasMarcadas[i].value);
    }

    // 7. Calculamos el peso total
    const pesoTotal = calcularCarga(combustibleElegido, equipamientoElegido);

    // 8. Texto del equipamiento
    let textoEquipamiento = 'Ninguno';
    if (equipamientoElegido.length > 0) {
        textoEquipamiento = equipamientoElegido.join(', ');
    }

    // 9. Mostramos el resumen final
    feedbackBox.textContent = 'Registro completado. Código: ' + codigo +
        ' | Combustible: ' + combustibleElegido +
        ' | Equipamiento: ' + textoEquipamiento +
        ' | Carga estimada: ' + pesoTotal + ' kg';
    feedbackBox.classList.add('panel-estado-mision');
});


// =====================================================================
// RETO 4 — Marcar y desmarcar misiones históricas (classList.toggle)
// =====================================================================

// 1. Todas las <ul> del documento
const listasUl = document.querySelectorAll('ul');

// 2. Comprobamos que exista una segunda lista
if (listasUl.length > 1) {
    // 3. La segunda <ul> (índice 1) es la de Misiones Espaciales Históricas
    const listaMisiones = listasUl[1];
    const itemsMision = listaMisiones.querySelectorAll('li');

    // 4. Añadimos un evento click a cada <li>
    for (let i = 0; i < itemsMision.length; i++) {
        itemsMision[i].addEventListener('click', function () {
            // 5. Alternamos el resaltado
            itemsMision[i].classList.toggle('mision-destacada');
        });
    }
}
