
// ============================================
// MiControl Financiero
// HU01 - Registrar ingresos y gastos
// HU02 - Consultar movimientos
// HU03 - Editar movimientos
// HU04 - Eliminar movimientos
// HU05 - Buscar y filtrar movimientos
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
const movementIdInput = document.getElementById("movement-id");
const saveButton = document.getElementById("save-button");
const cancelEditButton = document.getElementById("cancel-edit-button");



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
    const editingId = movementIdInput.value;

    if (editingId) {
        const movementIndex = movements.findIndex(
            movement => String(movement.id) === editingId
        );

        if (movementIndex === -1) {
            alert("No se ha encontrado el movimiento.");
            return;
        }
        movements[movementIndex] = {
            ...movements[movementIndex],
            type: type,
            description: description,
            amount: amount,
            date: date
        };

        alert("Movimiento actualizado correctamente.");

    } else {
        const newMovement = {
            id: Date.now(),
            type: type,
            description: description,
            amount: amount,
            date: date
        };
        movements.push(newMovement);

        alert("Movimiento registrado correctamente.");

    }
    saveMovements();
    renderMovements();
    resetForm();

});

function editMovement(id) {

    const movement = movements.find(
        item => String(item.id) === String(id)
    );

    if (!movement) {
        alert("No se ha encontrado el movimiento.");
        return;
    }

    movementIdInput.value = movement.id;
    movementType.value = movement.type;
    movementDescription.value = movement.description;
    movementAmount.value = movement.amount;
    movementDate.value = movement.date;

    document.getElementById("form-title").textContent =
        "Editar movimiento";

    saveButton.textContent = "Guardar cambios";

    cancelEditButton.hidden = false;

    movementForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}

function resetForm() {

    movementForm.reset();

    movementIdInput.value = "";

    movementDate.value = getCurrentDate();

    document.getElementById("form-title").textContent =
        "Registrar movimiento";

    saveButton.textContent = "Guardar movimiento";

    cancelEditButton.hidden = true;

}

cancelEditButton.addEventListener("click", function() {

    resetForm();

});

// HU04 - Eliminar por identificador, previa confirmación.
function deleteMovement(id) {
    const index = movements.findIndex(item => String(item.id) === String(id));
    if (index === -1) return;
    if (!confirm("¿Deseas eliminar este movimiento? Esta acción no se puede deshacer.")) return;
    movements.splice(index, 1);
    saveMovements();
    if (movementIdInput.value === String(id)) resetForm();
    renderMovements();
}

// HU05 - Los filtros solo afectan la visualización, no el almacenamiento.
const searchDescription = document.getElementById("search-description");
const filterType = document.getElementById("filter-type");
const filterDate = document.getElementById("filter-date");
const filterResults = document.getElementById("filter-results");

function normalizeSearch(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
function getFilteredMovements() {
    const search = normalizeSearch(searchDescription.value);
    return movements.filter(movement =>
        normalizeSearch(movement.description).includes(search) &&
        (!filterType.value || movement.type === filterType.value) &&
        (!filterDate.value || movement.date === filterDate.value)
    );
}
searchDescription.addEventListener("input", renderMovements);
filterType.addEventListener("change", renderMovements);
filterDate.addEventListener("change", renderMovements);
document.getElementById("clear-filters").addEventListener("click", function() {
    searchDescription.value = "";
    filterType.value = "";
    filterDate.value = "";
    renderMovements();
});

function renderMovements() {

    movementList.replaceChildren();

    const filteredMovements = getFilteredMovements();
    filterResults.textContent = `${filteredMovements.length} de ${movements.length} movimientos`;
    if (filteredMovements.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.className = "empty-message";
        cell.textContent = movements.length === 0 ? "Todavía no hay movimientos registrados." : "No se encontraron movimientos con estos filtros.";

        row.appendChild(cell);
        movementList.appendChild(row);

        updateSummary();

        return;
    }
    const sortedMovements = [...filteredMovements].sort((a, b) => {
        return b.date.localeCompare(a.date) || b.id - a.id;
    });
    sortedMovements.forEach(function(movement) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        const typeCell = document.createElement("td");
        const dateCell = document.createElement("td");
        const amountCell = document.createElement("td");
        const actionsCell = document.createElement("td");
        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Editar";
        editButton.className = "btn-edit";

        editButton.addEventListener("click", function() {
            editMovement(movement.id);
        });
        actionsCell.appendChild(editButton);
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Eliminar";
        deleteButton.className = "btn-delete";
        deleteButton.addEventListener("click", function() {
            deleteMovement(movement.id);
        });
        actionsCell.appendChild(deleteButton);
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
