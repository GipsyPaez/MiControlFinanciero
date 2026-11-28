
// ============================================
// MiControl Financiero
// HU01 - Registrar ingresos y gastos
// HU02 - Consultar movimientos
// ============================================

// ============================================
// HU01
// ============================================

const movementForm = document.getElementById("movement-form");

const movementType = document.getElementById("movement-type");
const movementDescription = document.getElementById("movement-description");
const movementAmount = document.getElementById("movement-amount");
const movementDate = document.getElementById("movement-date");

const movementList = document.getElementById("movement-list");

const totalIncome = document.getElementById("total-income");
const totalExpense = document.getElementById("total-expense");
const totalBalance = document.getElementById("total-balance");



let movements = JSON.parse(localStorage.getItem("movimientos")) || [];

const currencyFormatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
});

function getCurrentDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

movementDate.value = getCurrentDate();

function saveMovements() {
    localStorage.setItem("movimientos", JSON.stringify(movements));
}


movementForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const type = movementType.value;
    const description = movementDescription.value.trim();
    const amount = Number(movementAmount.value);
    const date = movementDate.value;


    if (
        !type ||
        !description ||
        !date ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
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


    saveMovements();
    renderMovements();

    alert("Movimiento registrado correctamente.");


    movementForm.reset();
    movementDate.value = getCurrentDate();

});


// ============================================
// HU02
// ============================================

function renderMovements() {

    movementList.replaceChildren();

    if (movements.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.className = "empty-message";
        cell.textContent = "Todavía no hay movimientos registrados.";

        row.appendChild(cell);
        movementList.appendChild(row);

        updateSummary();

        return;
    }
    const sortedMovements = [...movements].sort((a, b) => {
        return b.date.localeCompare(a.date) || b.id - a.id;
    });
    sortedMovements.forEach(function(movement) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        const typeCell = document.createElement("td");
        const dateCell = document.createElement("td");
        const amountCell = document.createElement("td");
        const actionsCell = document.createElement("td");

        descriptionCell.textContent = movement.description;

        typeCell.textContent =
            movement.type === "ingreso" ? "Ingreso" : "Gasto";

        typeCell.style.color =
            movement.type === "ingreso" ? "#15966a" : "#dc5555";

        typeCell.style.fontWeight = "bold";


        const formattedDate = new Date(movement.date + "T00:00:00");

        dateCell.textContent = formattedDate.toLocaleDateString("es-CO");
        amountCell.textContent = currencyFormatter.format(movement.amount);
        amountCell.style.fontWeight = "bold";
        amountCell.style.color =
            movement.type === "ingreso" ? "#15966a" : "#dc5555";

        row.append(
            descriptionCell,
            typeCell,
            dateCell,
            amountCell,
            actionsCell
        );
        movementList.appendChild(row);

    });

    updateSummary();

}
function updateSummary() {

    let income = 0;
    let expense = 0;

    movements.forEach(function(movement) {

        if (movement.type === "ingreso") {
            income += movement.amount;
        }

        if (movement.type === "gasto") {
            expense += movement.amount;
        }

    });

    const balance = income - expense;

    totalIncome.textContent = currencyFormatter.format(income);
    totalExpense.textContent = currencyFormatter.format(expense);
    totalBalance.textContent = currencyFormatter.format(balance);
}

renderMovements();
