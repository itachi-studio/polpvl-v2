/**
 * PolPVL Calculator - Flooring Cost Calculator
 * Calculates material and installation costs for different flooring types
 */

class FlooringCalculator {
    constructor() {
        this.initElements();
        this.bindEvents();
        this.selectedType = null;
        this.currentPrices = {};
    }

    initElements() {
        this.areaInput = document.getElementById('area');
        this.flooringChips = document.querySelectorAll('.calculator-chip');
        this.installationCheckbox = document.getElementById('need-installation');
        this.resultDiv = document.getElementById('calculator-result');
        this.totalPrice = document.getElementById('total-price');
        this.materialCost = document.getElementById('material-cost');
        this.installationCost = document.getElementById('installation-cost');
    }

    bindEvents() {
        // Area input change
        this.areaInput.addEventListener('input', () => this.calculate());
        this.areaInput.addEventListener('keyup', () => this.calculate());

        // Flooring type selection
        this.flooringChips.forEach(chip => {
            chip.addEventListener('click', () => this.selectFlooringType(chip));
        });

        // Installation checkbox
        this.installationCheckbox.addEventListener('change', () => this.calculate());

        // Form validation for area input
        this.areaInput.addEventListener('blur', () => this.validateArea());
    }

    selectFlooringType(chip) {
        // Remove active class from all chips
        this.flooringChips.forEach(c => c.classList.remove('active'));

        // Add active class to selected chip
        chip.classList.add('active');

        // Store selected type and prices
        this.selectedType = chip.dataset.type;
        this.currentPrices = {
            material: parseInt(chip.dataset.material),
            installation: parseInt(chip.dataset.installation)
        };

        // Calculate if we have area
        this.calculate();
    }

    validateArea() {
        const area = parseFloat(this.areaInput.value);

        if (isNaN(area) || area <= 0) {
            this.areaInput.classList.add('error');
            return false;
        } else {
            this.areaInput.classList.remove('error');
            return true;
        }
    }

    calculate() {
        const area = parseFloat(this.areaInput.value);

        // Validate inputs
        if (!this.validateArea() || !this.selectedType || isNaN(area)) {
            this.hideResult();
            return;
        }

        // Calculate costs
        const materialCostTotal = Math.round(area * this.currentPrices.material);
        const installationCostTotal = this.installationCheckbox.checked ?
            Math.round(area * this.currentPrices.installation) : 0;
        const total = materialCostTotal + installationCostTotal;

        // Update display
        this.updateDisplay(materialCostTotal, installationCostTotal, total);
        this.showResult();
    }

    updateDisplay(materialCost, installationCost, total) {
        this.materialCost.textContent = this.formatPrice(materialCost);
        this.installationCost.textContent = this.formatPrice(installationCost);
        this.totalPrice.textContent = this.formatPrice(total);

        // Update installation cost visibility
        const installationRow = this.installationCost.closest('div');
        installationRow.style.opacity = this.installationCheckbox.checked ? '1' : '0.5';
    }

    formatPrice(price) {
        // Format price with thousand separators and тг suffix
        return new Intl.NumberFormat('ru-RU').format(price) + ' тг';
    }

    showResult() {
        this.resultDiv.style.display = 'block';
        this.resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Add animation class
        this.resultDiv.classList.add('result-show');
        setTimeout(() => this.resultDiv.classList.remove('result-show'), 300);
    }

    hideResult() {
        this.resultDiv.style.display = 'none';
    }

    // Public method to get calculation data for form submission
    getCalculationData() {
        const area = parseFloat(this.areaInput.value);

        if (!this.selectedType || isNaN(area)) {
            return null;
        }

        return {
            area: area,
            flooringType: this.selectedType,
            needInstallation: this.installationCheckbox.checked,
            materialCost: Math.round(area * this.currentPrices.material),
            installationCost: this.installationCheckbox.checked ?
                Math.round(area * this.currentPrices.installation) : 0,
            totalCost: Math.round(area * this.currentPrices.material) +
                (this.installationCheckbox.checked ? Math.round(area * this.currentPrices.installation) : 0)
        };
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.calculator = new FlooringCalculator();

    // Smooth scrolling for anchor links from calculator
    const calculatorLinks = document.querySelectorAll('.calculator-actions a[href^="#"]');
    calculatorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Pre-fill calculator if coming from services section
    const urlParams = new URLSearchParams(window.location.search);
    const flooringType = urlParams.get('type');
    if (flooringType) {
        const chip = document.querySelector(`[data-type="${flooringType}"]`);
        if (chip) {
            setTimeout(() => chip.click(), 100);
        }
    }
});

// Export for potential use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FlooringCalculator;
}