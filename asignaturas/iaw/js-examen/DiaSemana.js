//Restricciones: no utilizar arrays, bucles, funciones ni ningún otro recurso que no aparezca en las capturas

/* Swtich + if/ else + operadores de comparación
Crear un programa que reciba un número del 1 al 7 y muestre el dia de la semana correspindiente.
*/

//Declara una variable dia con un número del 1 al 7
let dia = 3

//Utiliza switch, case, break y default para asignar el nombre del dia y una variable nombreDia. en caso de que no sea un número del 1 al 7, asigna a nombreDia el valor "Número de día inválido" con default
let nombreDia

switch (dia) {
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
        nombreDia = "Número de día inválido"
}

//Mostrar el nombre del dia por consola
console.log("El día de la semana correspondiente es: " + nombreDia)

// Utiliza if / else para indicar si el día es laborable o si corresponde a fin de semana.

if (dia >=1 && dia <= 5) {
    console.log(nombreDia + " es un día laborable")
} else if (dia === 6 || dia === 7) {
    console.log(nombreDia + " corresponde a fin de semana")
} else {
    console.log("El número de día ingresado no es válido")
}

//Utiliza el operador ternario para generar un mensaje que indique si el día seleccionado es sábado o domingo.

let mensajeFinDeSemana = (dia === 6)
    ? "El día seleccionado es sábado"
    : (dia === 7)
        ? "El día seleccionado es domingo"
        : "El día seleccionado no es sábado ni domingo";

console.log(mensajeFinDeSemana)


