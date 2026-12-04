//Declarar nombre apellidos edad nota media y si está matriculado

let nombre = "Marco"
let apellidos = "Roblin Bianchi"
let edad = 22
let notamedia = 9.5
let matriculado = true

// Crear una variable nombreCompleto concatenando nombre y apellidos
let nombreCompleto = nombre + " " + apellidos

// Calcula la edad que tendrá dentro de 5 años

let edad5años = edad + 5

//Muestra el nombre completo, la edad actual, la edad futura y la nota media

console.log("Nombre completo: " + nombreCompleto)
console.log("Edad actual: " + edad)
console.log("Edad en 5 años: " + edad5años)
console.log("Nota media: " + notamedia)

// Utiliza typeof para mostrar el tipo de dato del nombre, la edad y la nota.

console.log("Tipo de dato de nombre: " + typeof nombre)
console.log("Tipo de dato de edad: " + typeof edad)
console.log("Tipo de dato de nota media: " + typeof notamedia)

//declara una variable sin asignarle ningun valor y otra con valor null

let variableSinValor
let variableConValorNull = null

//Muestra ambas variables por consola

console.log("Variable sin valor: " + variableSinValor)
console.log("Variable con valor null: " + variableConValorNull)

