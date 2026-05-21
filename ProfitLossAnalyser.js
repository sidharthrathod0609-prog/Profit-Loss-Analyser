// ================= LIVE PRICE DATA =================
let goldPrice = 1500000; // per kg
let silverPrice = 270000; // per kg

const goldHistory = [];
const silverHistory = [];
const timeLabels = [];

// ================= FETCH / SIMULATE PRICES =================
async function updatePrices() {
    try {
        // Optional API (will fail offline, fallback works)
        const response = await fetch("https://api.metals.live/v1/spot");
        const data = await response.json();

        goldPrice = Math.round(data[0].gold * 32.15);
        silverPrice = Math.round(data[0].silver * 32.15);
    } catch (error) {
        // Offline simulation
        goldPrice += Math.floor(Math.random() * 2000 - 1000);
        silverPrice += Math.floor(Math.random() * 500 - 250);
    }

    document.getElementById("goldPrice").innerText = goldPrice;
    document.getElementById("silverPrice").innerText = silverPrice;

    updateGraph();
}

// ================= GRAPH =================
const ctx = document.getElementById("priceChart");

const priceChart = new Chart(ctx, {
    type: "line",
    data: {
        labels: timeLabels,
        datasets: [{
                label: "Gold (₹/kg)",
                data: goldHistory,
                borderColor: "gold",
                tension: 0.4
            },
            {
                label: "Silver (₹/kg)",
                data: silverHistory,
                borderColor: "silver",
                tension: 0.4
            }
        ]
    }
});

function updateGraph() {
    const time = new Date().toLocaleTimeString();

    if (timeLabels.length >= 10) {
        timeLabels.shift();
        goldHistory.shift();
        silverHistory.shift();
    }

    timeLabels.push(time);
    goldHistory.push(goldPrice);
    silverHistory.push(silverPrice);

    priceChart.update();
}

updatePrices();
setInterval(updatePrices, 1000);

// ================= CUSTOMER CLASS =================
class Customer {
    constructor(id, name, date, metal, qty, buyPrice) {
        this.id = id;
        this.name = name;
        this.date = date;
        this.metal = metal;
        this.qty = qty;
        this.buyPrice = buyPrice;
    }

    currentValue() {
        return this.metal === "gold" ?
            goldPrice * this.qty :
            silverPrice * this.qty;
    }

    profit() {
        return this.currentValue() - this.buyPrice;
    }
}

// ================= DATA =================
let customers = [];
let registerNumber = 1001;

// ================= REGISTER CUSTOMER =================
document.getElementById("registerBtn").addEventListener("click", () => {
    const name = document.getElementById("custName").value;
    const date = document.getElementById("purchaseDate").value;
    const metal = document.getElementById("metalType").value;
    const qty = Number(document.getElementById("quantity").value);
    const buy = Number(document.getElementById("buyPrice").value);

    if (!name || !date || qty <= 0 || buy <= 0) {
        alert("Please fill all fields correctly");
        return;
    }

    const customer = new Customer(
        registerNumber++,
        name,
        date,
        metal,
        qty,
        buy
    );

    customers.push(customer);
    alert(`Customer Registered!\nRegister Number: ${customer.id}`);
});

// ================= SEARCH CUSTOMER =================
document.getElementById("searchBtn").addEventListener("click", () => {

    const id = Number(document.getElementById("searchId").value);
    const customer = customers.find(c => c.id === id);

    const resultDiv = document.getElementById("result");

    if (!customer) {
        resultDiv.innerHTML = "❌ Customer not found";
        resultDiv.className = "result loss";
        return;
    }

    const currentPrice = customer.currentValue();
    const profitAmount = customer.profit();

    let statusClass = "";
    let statusText = "";

    if (profitAmount > 0) {
        statusClass = "profit";
        statusText = "Profit";
    } else if (profitAmount < 0) {
        statusClass = "loss";
        statusText = "Loss";
    } else {
        statusClass = "neutral";
        statusText = "No Profit / No Loss";
    }

    resultDiv.innerHTML = `
        <p><b>Name:</b> ${customer.name}</p>
        <p><b>Metal:</b> ${customer.metal}</p>
        <p><b>Quantity:</b> ${customer.qty} kg</p>
        <p><b>Bought Price:</b> ₹${customer.buyPrice}</p>
        <p><b>Current Price:</b> ₹${currentPrice}</p>
        <p class="${statusClass}">
            <b>${statusText}:</b> ₹${profitAmount}
        </p>
    `;
});