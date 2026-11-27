
// ========================================
// HU01 - REGISTRAR INGRESOS Y GASTOS
// ========================================

const movementForm = document.getElementById("movement-form");

const movementType = document.getElementById("movement-type");
const movementDescription = document.getElementById("movement-description");
const movementAmount = document.getElementById("movement-amount");
const movementDate = document.getElementById("movement-date");


let movements = JSON.parse(localStorage.getItem("movimientos")) || [];

movementDate.value = new Date().toLocaleDateString("en-CA");

movementForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const type = movementType.value;
    const description = movementDescription.value.trim();
    const amount = Number(movementAmount.value);
    const date = movementDate.value;


    if (!type || !description || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Por favor, introduce todos los datos correctamente.");
        return;
    }

    const newMovement = {
        id: Date.now(),
        type: type,
        description: description,
        amount: amount,
        date: date
    };


    movements.push(newMovement);


    localStorage.setItem("movimientos", JSON.stringify(movements));

    alert("Movimiento registrado correctamente.");

    movementForm.reset();
    movementDate.value = new Date().toLocaleDateString("en-CA");

});
