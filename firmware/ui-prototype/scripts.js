// ========================
// === GLOBAL CONSTANTS ===
// ========================

const VISIBLE_PORTS = 2;
// create an array of dropdown port menu objects
const portDropdowns = [];

const PORTS = new portObjectsHandler(22);   // specify 22 ports in use


function createChart(canvasID, port, isVoltage, lineColor) {

    const canvasEl = typeof canvasID === 'string'
        ? document.getElementById(canvasID)
        : canvasID;

    if (!canvasEl) return null;

    // Destroy existing chart on this canvas if one already exists
    if (chartInstances[canvasEl.id]) {
        chartInstances[canvasEl.id].destroy();
    }

    const chartData = port.getChartData();
    const metricLabel = isVoltage ? 'Voltage (V)' : 'Current (A)';
    const seriesData = isVoltage ? chartData.voltages : chartData.currents;

    const chart = new Chart(canvasEl, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: [{
                label: metricLabel,
                data: seriesData,
                borderColor: lineColor,
                backgroundColor: lineColor,
                tension: 0.1,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: {
                title: {
                    display: true,
                    text: `${port.name} - ${metricLabel}`
                }
            },

            scales: {
                x: {
                    ticks: {
                        maxTicksLimit: 6
                    }
                }
            }
            /*
            scales: {
                x: {
                    type: 'linear',
                    min: Date.now() - 60000,
                    max: Date.now(),
                    ticks: {
                        maxTicksLimit: 6,
                        callback: (val) => new Date(val).toLocaleTimeString([], {
                            minute: '2-digit',
                            second: '2-digit'
                        })
                    }
                }
            }
                */
        }
    });

    chartInstances[canvasEl.id] = chart;
    return chart;
}

// =========================
// === CLASS DEFINITIONS ===
// =========================


class portDropdown {
    constructor() {
        this.selectElement = document.createElement('select');
        this.populateOptions();
    }

    populateOptions() {
        // reset the contents of the menu
        this.selectElement.innerHTML = '<option value="" disabled selected>Select a port...</option>';

        // for every port object, add its name as an option
        PORT_OBJECTS.forEach((port, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `#${port.id}: ${port.name}`;

            this.selectElement.appendChild(option); // add the new option to the array of options
        });
    }
    
}

function refreshAllDropdowns() {
    portDropdowns.forEach(dropdown => {
        dropdown.populateOptions();
    });
}





// ===========================
// === MAIN JS TO RUN ONCE ===
// ===========================





// add the dropdowns to the selection area
const portSelectionArea = document.getElementById('port-selection-area');

const chartInstances = {
    chartA: null,
    chartB: null,
    chartC: null,
    chartD: null
};

portSelectionArea.innerHTML = ''; // clear the inner HTML

for(let i = 0; i < VISIBLE_PORTS; i++) {

    const dropdownInstance = new portDropdown();
    portDropdowns.push(dropdownInstance);

    // dropdown changed listener
    dropdownInstance.selectElement.addEventListener('change', () => {
        displayCharts();
    });

    portSelectionArea.appendChild(dropdownInstance.selectElement);
}

p0 = null;
p1 = null;

function displayCharts() {

    p0 = PORT_OBJECTS[portDropdowns[0].selectElement.value];
    p1 = PORT_OBJECTS[portDropdowns[1].selectElement.value];
   
    if (p0) {
        createChart('chartA', p0, true, 'rgba(0,0,255,1');
        createChart('chartB', p0, false, 'rgba(255,0,0,1');
        p0.visible = true;
    }
    if (p1) {
        createChart('chartC', p1, true, 'rgba(0,0,255,1');
        createChart('chartD', p1, false, 'rgba(255,0,0,1');
        p1.visible = true;
    }


}

function updateVisibleCharts() {
    chartInstances.forEach(element => {
        if(element.visible === true) {
            
        }
    });

}

/*
// generate random numbers for each port(() => {
setInterval(() => {
    PORT_OBJECTS.forEach(port => {
        port.add(
            Number((Math.random() * 24).toFixed(2)),
            Number((Math.random() * 5).toFixed(2))
        );
    });
    p1.update('none');
    p0.update('none');
}, 100);
*/


/* AI GENERATED BELOW:

// ==========================================
// === SSE PACKET RECEIVER & SENDER SETUP ===
// ==========================================

// 1. Establish SSE Connection to receive packets every 100ms
const eventSource = new EventSource('/events');

eventSource.onmessage = function(event) {
    try {
        const packet = JSON.parse(event.data);
        
        // Find the matching port object and add data
        const targetPort = PORT_OBJECTS.find(p => p.id === packet.port);
        if (targetPort) {
            targetPort.add(packet.voltage, packet.current);
            
            // If charts are currently displayed, update them dynamically
            if (typeof displayCharts === 'function') {
                displayCharts();
            }
        }
    } catch (e) {
        console.error("Failed to parse incoming SSE packet:", e);
    }
};

eventSource.onerror = function(err) {
    console.error("SSE connection error:", err);
};


// 2. Function to send packets or console commands back to the C server
function sendCommandToServer(commandText) {
    fetch('/command', {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain'
        },
        body: commandText
    })
    .then(response => response.json())
    .then(data => {
        console.log("Server response:", data);
    })
    .catch(error => {
        console.error("Error sending command to server:", error);
    });
}

// Hook into your existing console command parser (in console.js or scripts.js)
// Whenever a command is successfully processed, notify the server:
const originalParseCommand = window.parseConsoleCommand;
if (typeof parseConsoleCommand === 'function') {
    // We can wrap or call sendCommandToServer inside parseConsoleCommand
}


*/