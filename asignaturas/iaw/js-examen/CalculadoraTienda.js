let precioProducto = 25

let cantidadProducto = 4

let descuento = 0.1 //Esto es un 10% de descuento

//Calcula el precio total sin descuento
let precioTotalSinDescuento = precioProducto * cantidadProducto
console.log("Precio total sin descuento: " + precioTotalSinDescuento)

//Calcula el importe del descuento y el precio final
let importeDescuento = precioTotalSinDescuento * descuento
console.log("Importe del descuento: " + importeDescuento)
let precioFinal = precioTotalSinDescuento - importeDescuento
console.log("Precio final con descuento: " + precioFinal)

//Utiliza operadores de asignación para modificar el precio final
precioFinal += 5 //Añade 5 al precio final
console.log("Precio final después de añadir 5: " + precioFinal)

//Calcula el precio medio por unidad
let precioMedioPorUnidad = precioFinal / cantidadProducto
console.log("Precio medio por unidad: " + precioMedioPorUnidad)

//Comprueba si el precio final es mayor a 80 sin usar estructuras condicionales
let esMayorA80 = precioFinal > 80
console.log("¿El precio final es mayor a 80? " + esMayorA80)

//Compara 2 cantidades utilizando ==, ===, != y !==
let cantidad1 = 10
let cantidad2 = "10"
console.log("cantidad1 == cantidad2: " + (cantidad1 == cantidad2))
console.log("cantidad1 === cantidad2: " + (cantidad1 === cantidad2))
console.log("cantidad1 != cantidad2: " + (cantidad1 != cantidad2))
console.log("cantidad1 !== cantidad2: " + (cantidad1 !== cantidad2))


