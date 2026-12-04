//Restricciones: solo se puede usar con los elementos de capturas

let nombreUsuario = "Marco"
let edadUsuario = 22
let alumno=true
let autorizacionAcceso = true
let horasAula = 3
let diaSemana = 3

//Contruye un mensaje de presentación concatenando nombre y edad
let mensajePresentacion = "Hola, mi nombre es " + nombreUsuario + " y tengo " + edadUsuario + " años."
console.log(mensajePresentacion)

//Calcula cuántos minutos respresentan las horas solicitadas

let minutosAula = horasAula * 60
console.log("Número de minutos en el aula: " + minutosAula)

//Comprueba mediante operadores de comparación si tiene al menos 16 años

let esMayorDeEdad = edadUsuario >= 16
console.log("¿El usuario es mayor de edad? " + esMayorDeEdad)

//Utiliza operadores lógicos para determinar si puede entrar:  debe tener al menos 16 años y ser alumno y disponer de autorización

let puedeEntrar = esMayorDeEdad && alumno && autorizacionAcceso

//Utiliza if / else if / else para mostrar el resultado de acceso

if (puedeEntrar) {
    console.log("Acceso permitido")
}   else if (!esMayorDeEdad) {
    console.log("Acceso denegado: el usuario no es mayor de edad")
}   else if (!alumno) {
    console.log("Acceso denegado: el usuario no es alumno")
}   else if (!autorizacionAcceso) {
    console.log("Acceso denegado: el usuario no tiene autorización de acceso")
}   else {
    console.log("Acceso denegado: el usuario no cumple con los requisitos")
}

//Utiliza switch para mostrar el nombre del día seleccionado

let nombreDia 

switch(diaSemana){
    case 1:
        nombreDia = "Lunes"
        break
    case 2:
        nombreDia = "Martes"
        break
    case 3:
        nombreDia = "Miércoles"
        break
    case 4:
        nombreDia = "Jueves"
        break
    case 5:
        nombreDia = "Viernes"
        break
    case 6:
        nombreDia = "Sábado"
        break
    case 7:
        nombreDia = "Domingo"
        break
    default:
        nombreDia = "No es un número de día válido"
}

console.log(nombreDia)

//Utiliza el operador ternario para indicar si la diración solicitada super las 2h

let horasMax = (horasAula > 2) ? "Sí supera las 2h" : "No supera las 2h"

console.log(horasMax + ", Las horas que se han solicitado són: " + horasAula)