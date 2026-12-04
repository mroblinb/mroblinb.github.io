// restricciones: usar únicamente las estructuras condicionales y los operadores estudiados en las capturas

//if / else if / else + operadores lógicos + ternario

let nombreAlumno = "Marco"
let notaExamen = 10
let faltasAsistencia = 3
let EntregadoTrabajo = true

//Si la nota es igual o superior a 5, aprueba, si no suspende.

if (notaExamen >= 5) {
    console.log(nombreAlumno + " ha aprobado el examen con una nota de " + notaExamen)
} else {
    console.log(nombreAlumno + " ha suspendido el examen con una nota de " + notaExamen)
}

//Si la nota es igual o superior a 9, muestra un mensaje de sobresaliente

if (notaExamen >= 9) {
    console.log(nombreAlumno + ": nota sobresaliente")
}

//Si la nota es inferior a 5, muestra un mensaje de recuperación

if (notaExamen < 5) {
    console.log(nombreAlumno + ": necesita recuperación")
} else {
    console.log(nombreAlumno + ": no necesita recuperación")
}

//Si el alumno tiene menos de 3 faltas y ha entregado el trabajo, muestra que cumple las condiciones de evaluación continua

if (faltasAsistencia < 3 && EntregadoTrabajo) {
    console.log(nombreAlumno + " cumple las condiciones de evaluación continua")
} else {
    console.log(nombreAlumno + " no cumple las condiciones de evaluación continua")
}

//Utiliza &&, || y ! en diferentes comprobaciones.

if (notaExamen >= 5 && faltasAsistencia < 3) {
    console.log(nombreAlumno + " ha aprobado el examen y tiene menos de 3 faltas")
} else {
    console.log(nombreAlumno + " no ha aprobado el examen o tiene 3 o más faltas")
}

if (notaExamen < 5 || !EntregadoTrabajo) {
    console.log(nombreAlumno + " ha suspendido el examen o no ha entregado el trabajo")
} else {
    console.log(nombreAlumno + " ha aprobado el examen y ha entregado el trabajo")
}


