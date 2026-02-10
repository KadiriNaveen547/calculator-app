class CompactCalculator {
    constructor() {
        this.currentExpression = '0';
        this.currentResult = '0';
        this.memory = 0;
        this.isMemorySet = false;
        this.history = [];
        this.isDarkTheme = false;
        this.isHistoryOpen = false;
        
        this.initializeElements();
        this.bindEvents();
        this.loadHistory();
        this.setupKeyboardSupport();
        this.initTheme();
        this.updateDisplay();
    }

    initializeElements() {
        this.expressionEl = document.getElementById('expression');
        this.resultEl = document.getElementById('result');
        this.historyList = document.getElementById('history-list');
        this.memoryIndicator = document.getElementById('memory-indicator');
        this.memoryStatus = document.getElementById('memory-status');
        this.themeToggle = document.getElementById('theme-toggle');
        this.historyToggle = document.getElementById('history-toggle');
        this.closeHistory = document.getElementById('close-history');
        this.clearHistoryBtn = document.getElementById('clear-history');
        this.historyPanel = document.getElementById('history-panel');
        this.calcTitle = document.querySelector('.calc-title');
        this.featuresTooltip = document.getElementById('features-tooltip');
        this.memoryButtons = document.getElementById('memory-buttons');
    }

    bindEvents() {
        // Number buttons
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.animateButton(e.target);
                this.inputNumber(btn.dataset.number);
            });
        });

        // Operator buttons
        document.querySelectorAll('.op-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.animateButton(e.target);
                this.inputOperator(btn.dataset.action);
            });
        });

        // Function buttons
        document.querySelectorAll('.func-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.animateButton(e.target);
                this.handleFunction(btn.dataset.action);
            });
        });

        // Advanced buttons
        document.querySelectorAll('.adv-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.animateButton(e.target);
                this.handleAdvanced(btn.dataset.action);
            });
        });

        // Memory buttons
        document.querySelectorAll('.mem-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.animateButton(e.target);
                this.handleMemory(btn.dataset.action);
            });
        });

        // Equals button
        document.querySelector('.eq-btn').addEventListener('click', (e) => {
            this.animateButton(e.target);
            this.calculate();
        });

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // History toggle
        this.historyToggle.addEventListener('click', () => this.toggleHistory());
        this.closeHistory.addEventListener('click', () => this.toggleHistory(false));

        // Clear history
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Features tooltip
        this.calcTitle.addEventListener('mouseenter', () => {
            this.featuresTooltip.classList.add('active');
        });

        this.calcTitle.addEventListener('mouseleave', () => {
            this.featuresTooltip.classList.remove('active');
        });

        this.calcTitle.addEventListener('click', () => {
            this.featuresTooltip.classList.toggle('active');
        });

        // Close history when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isHistoryOpen && 
                !this.historyPanel.contains(e.target) && 
                !this.historyToggle.contains(e.target)) {
                this.toggleHistory(false);
            }
        });

        // Memory buttons hover effect
        this.memoryButtons.addEventListener('mouseenter', () => {
            this.memoryButtons.style.opacity = '1';
        });

        this.memoryButtons.addEventListener('mouseleave', () => {
            this.memoryButtons.style.opacity = '0.9';
        });
    }

    setupKeyboardSupport() {
        document.addEventListener('keydown', (e) => {
            // Prevent default for calculator keys
            const calculatorKeys = ['0','1','2','3','4','5','6','7','8','9',
                                  '+','-','*','/','.','Enter','=','Escape',
                                  'Delete','Backspace','%'];
            
            if (calculatorKeys.includes(e.key)) {
                e.preventDefault();
            }

            if (e.key >= '0' && e.key <= '9') {
                const btn = document.querySelector(`.num-btn[data-number="${e.key}"]`);
                if (btn) this.animateButton(btn);
                this.inputNumber(e.key);
            } else if (['+', '-', '*', '/'].includes(e.key)) {
                const btn = document.querySelector(`.op-btn[data-action="${e.key}"]`);
                if (btn) this.animateButton(btn);
                this.inputOperator(e.key);
            } else if (e.key === '.') {
                const btn = document.querySelector('.func-btn[data-action="."]');
                if (btn) this.animateButton(btn);
                this.inputDecimal();
            } else if (e.key === 'Enter' || e.key === '=') {
                const btn = document.querySelector('.eq-btn');
                if (btn) this.animateButton(btn);
                this.calculate();
            } else if (e.key === 'Escape' || e.key === 'Delete') {
                const btn = document.querySelector('.func-btn[data-action="C"]');
                if (btn) this.animateButton(btn);
                this.clearAll();
            } else if (e.key === 'Backspace') {
                const btn = document.querySelector('.adv-btn[data-action="backspace"]');
                if (btn) this.animateButton(btn);
                this.backspace();
            } else if (e.key === '%') {
                const btn = document.querySelector('.func-btn[data-action="%"]');
                if (btn) this.animateButton(btn);
                this.calculatePercentage();
            } else if (e.key === 'h' || e.key === 'H') {
                this.toggleHistory();
            } else if (e.key === 't' || e.key === 'T') {
                this.toggleTheme();
            }
        });
    }

    animateButton(button) {
        button.classList.add('clicked');
        setTimeout(() => {
            button.classList.remove('clicked');
        }, 100);
    }

    inputNumber(num) {
        if (this.currentExpression === '0' || this.currentExpression === 'Error') {
            this.currentExpression = num;
        } else {
            this.currentExpression += num;
        }
        this.updateDisplay();
    }

    inputOperator(op) {
        const lastChar = this.currentExpression.slice(-1);
        const operators = ['+', '-', '*', '/'];
        
        if (this.currentExpression === 'Error') {
            this.currentExpression = '0';
        }
        
        if (operators.includes(lastChar)) {
            this.currentExpression = this.currentExpression.slice(0, -1) + op;
        } else {
            this.currentExpression += op;
        }
        this.updateDisplay();
    }

    inputDecimal() {
        const parts = this.currentExpression.split(/[\+\-\*\/]/);
        const lastPart = parts[parts.length - 1];
        
        if (!lastPart.includes('.')) {
            this.currentExpression += '.';
            this.updateDisplay();
        }
    }

    handleFunction(func) {
        switch(func) {
            case 'C':
                this.clearAll();
                break;
            case 'CE':
                this.clearEntry();
                break;
            case '%':
                this.calculatePercentage();
                break;
            case '.':
                this.inputDecimal();
                break;
            case '+/-':
                this.toggleSign();
                break;
        }
    }

    handleAdvanced(func) {
        switch(func) {
            case 'sqrt':
                this.calculateSquareRoot();
                break;
            case 'square':
                this.calculateSquare();
                break;
            case '1/x':
                this.calculateReciprocal();
                break;
            case 'backspace':
                this.backspace();
                break;
        }
    }

    handleMemory(action) {
        switch(action) {
            case 'MC':
                this.memoryClear();
                break;
            case 'MR':
                this.memoryRecall();
                break;
            case 'M+':
                this.memoryAdd();
                break;
            case 'M-':
                this.memorySubtract();
                break;
            case 'MS':
                this.memoryStore();
                break;
        }
    }

    async calculate() {
        try {
            if (this.currentExpression === 'Error' || this.currentExpression === '') {
                return;
            }

            // Clean up expression for evaluation
            let expression = this.currentExpression;
            
            // Handle edge cases
            if (expression.endsWith('+') || expression.endsWith('-') || 
                expression.endsWith('*') || expression.endsWith('/')) {
                expression = expression.slice(0, -1);
            }

            if (!expression) {
                expression = '0';
            }

            const response = await fetch('/calculate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    expression: expression
                })
            });

            const data = await response.json();
            
            if (data.error) {
                this.currentExpression = 'Error';
                this.currentResult = data.error;
                this.showNotification(data.error, 'error');
            } else {
                this.currentResult = data.result.toString();
                this.history = data.history || [];
                this.updateHistory();
                
                // Show success animation
                this.resultEl.style.color = '#2a9d8f';
                setTimeout(() => {
                    this.resultEl.style.color = '';
                }, 300);
            }
            
            this.updateDisplay();
            
        } catch (error) {
            console.error('Calculation error:', error);
            this.currentExpression = 'Error';
            this.currentResult = 'Network Error';
            this.showNotification('Network Error', 'error');
            this.updateDisplay();
        }
    }

    clearAll() {
        this.currentExpression = '0';
        this.currentResult = '0';
        this.updateDisplay();
    }

    clearEntry() {
        this.currentExpression = '0';
        this.updateDisplay();
    }

    backspace() {
        if (this.currentExpression.length > 1) {
            this.currentExpression = this.currentExpression.slice(0, -1);
        } else {
            this.currentExpression = '0';
        }
        this.updateDisplay();
    }

    calculateSquareRoot() {
        try {
            const value = eval(this.currentExpression);
            if (value < 0) {
                throw new Error('Negative number');
            }
            this.currentExpression = `Math.sqrt(${value})`;
            this.calculate();
        } catch {
            this.currentExpression = 'Error';
            this.currentResult = 'Invalid Input';
            this.showNotification('Cannot calculate square root of negative number', 'error');
            this.updateDisplay();
        }
    }

    calculateSquare() {
        try {
            const value = eval(this.currentExpression);
            this.currentExpression = `Math.pow(${value}, 2)`;
            this.calculate();
        } catch {
            this.currentExpression = 'Error';
            this.currentResult = 'Invalid Input';
            this.showNotification('Invalid calculation', 'error');
            this.updateDisplay();
        }
    }

    calculatePercentage() {
        try {
            const value = eval(this.currentExpression);
            this.currentExpression = `${value / 100}`;
            this.calculate();
        } catch {
            this.currentExpression = 'Error';
            this.currentResult = 'Invalid Input';
            this.showNotification('Invalid percentage calculation', 'error');
            this.updateDisplay();
        }
    }

    calculateReciprocal() {
        try {
            const value = eval(this.currentExpression);
            if (value === 0) {
                throw new Error('Division by zero');
            }
            this.currentExpression = `1/${value}`;
            this.calculate();
        } catch {
            this.currentExpression = 'Error';
            this.currentResult = 'Cannot divide by zero';
            this.showNotification('Cannot divide by zero', 'error');
            this.updateDisplay();
        }
    }

    toggleSign() {
        if (this.currentExpression !== '0' && this.currentExpression !== 'Error') {
            if (this.currentExpression.startsWith('-')) {
                this.currentExpression = this.currentExpression.slice(1);
            } else {
                this.currentExpression = '-' + this.currentExpression;
            }
            this.updateDisplay();
        }
    }

    // Memory Functions
    memoryStore() {
        try {
            const value = eval(this.currentExpression);
            this.memory = value;
            this.isMemorySet = true;
            this.updateMemoryIndicator();
            this.showNotification(`Memory stored: ${value}`, 'success');
        } catch {
            this.currentExpression = 'Error';
            this.showNotification('Cannot store invalid value', 'error');
            this.updateDisplay();
        }
    }

    memoryRecall() {
        if (this.isMemorySet) {
            this.currentExpression = this.memory.toString();
            this.updateDisplay();
            this.showNotification(`Memory recalled: ${this.memory}`, 'success');
        } else {
            this.showNotification('Memory is empty', 'warning');
        }
    }

    memoryClear() {
        this.memory = 0;
        this.isMemorySet = false;
        this.updateMemoryIndicator();
        this.showNotification('Memory cleared', 'success');
    }

    memoryAdd() {
        try {
            const value = eval(this.currentExpression);
            this.memory += value;
            this.isMemorySet = true;
            this.updateMemoryIndicator();
            this.showNotification(`Added to memory: ${value}`, 'success');
        } catch {
            this.currentExpression = 'Error';
            this.showNotification('Cannot add invalid value', 'error');
            this.updateDisplay();
        }
    }

    memorySubtract() {
        try {
            const value = eval(this.currentExpression);
            this.memory -= value;
            this.isMemorySet = true;
            this.updateMemoryIndicator();
            this.showNotification(`Subtracted from memory: ${value}`, 'success');
        } catch {
            this.currentExpression = 'Error';
            this.showNotification('Cannot subtract invalid value', 'error');
            this.updateDisplay();
        }
    }

    updateMemoryIndicator() {
        if (this.isMemorySet) {
            this.memoryIndicator.classList.add('active');
            this.memoryStatus.textContent = `Memory: ${this.memory}`;
            this.memoryStatus.style.color = 'var(--accent-color)';
        } else {
            this.memoryIndicator.classList.remove('active');
            this.memoryStatus.textContent = 'Memory: Empty';
            this.memoryStatus.style.color = '';
        }
    }

    async loadHistory() {
        try {
            const response = await fetch('/history');
            const data = await response.json();
            this.history = data.history || [];
            this.updateHistory();
        } catch (error) {
            console.error('Failed to load history:', error);
        }
    }

    async clearHistory() {
        try {
            const response = await fetch('/history', {
                method: 'DELETE'
            });
            
            if (response.ok) {
                this.history = [];
                this.updateHistory();
                this.showNotification('History cleared successfully!', 'success');
            }
        } catch (error) {
            console.error('Failed to clear history:', error);
            this.showNotification('Failed to clear history', 'error');
        }
    }

    updateHistory() {
        this.historyList.innerHTML = '';
        
        if (this.history.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'history-empty';
            emptyMessage.innerHTML = `
                <i class="fas fa-history"></i>
                <p>No calculations yet</p>
                <small>Your history will appear here</small>
            `;
            this.historyList.appendChild(emptyMessage);
            return;
        }
        
        this.history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            historyItem.innerHTML = `
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">${item.result}</div>
                <div class="history-time">${item.timestamp}</div>
            `;
            
            // Click to reuse expression
            historyItem.addEventListener('click', () => {
                this.currentExpression = item.expression;
                this.updateDisplay();
                this.showNotification('Expression loaded from history', 'success');
            });
            
            this.historyList.appendChild(historyItem);
        });
    }

    updateDisplay() {
        this.expressionEl.textContent = this.currentExpression;
        this.resultEl.textContent = this.currentResult;
    }

    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        document.documentElement.setAttribute('data-theme', 
            this.isDarkTheme ? 'dark' : 'light');
        
        this.themeToggle.innerHTML = this.isDarkTheme ? 
            '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        
        // Save theme preference
        localStorage.setItem('compact-calc-theme', this.isDarkTheme ? 'dark' : 'light');
        
        this.showNotification(
            `Switched to ${this.isDarkTheme ? 'dark' : 'light'} theme`, 
            'success'
        );
    }

    toggleHistory(open) {
        this.isHistoryOpen = open !== undefined ? open : !this.isHistoryOpen;
        
        if (this.isHistoryOpen) {
            this.historyPanel.classList.add('active');
            this.historyToggle.style.backgroundColor = 'var(--primary-color)';
            this.historyToggle.style.color = 'white';
        } else {
            this.historyPanel.classList.remove('active');
            this.historyToggle.style.backgroundColor = '';
            this.historyToggle.style.color = '';
        }
    }

    showNotification(message, type) {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Add icon based on type
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        if (type === 'error') icon = 'exclamation-circle';
        if (type === 'warning') icon = 'exclamation-triangle';
        
        notification.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${type === 'success' ? '#2a9d8f' : 
                        type === 'error' ? '#e76f51' : 
                        type === 'warning' ? '#f4a261' : '#4361ee'};
            color: white;
            padding: 12px 20px;
            border-radius: 10px;
            box-shadow: var(--shadow-md);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.9rem;
            font-weight: 500;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    initTheme() {
        const savedTheme = localStorage.getItem('compact-calc-theme');
        this.isDarkTheme = savedTheme === 'dark';
        
        if (this.isDarkTheme) {
            document.documentElement.setAttribute('data-theme', 'dark');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
}

// Add CSS animations for notifications
document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .history-empty {
            text-align: center;
            padding: 40px 20px;
            color: var(--text-light);
        }
        
        .history-empty i {
            font-size: 3rem;
            margin-bottom: 15px;
            color: var(--border-color);
        }
        
        .history-empty p {
            font-size: 1.1rem;
            margin-bottom: 5px;
        }
        
        .history-empty small {
            font-size: 0.85rem;
        }
    `;
    document.head.appendChild(style);
    
    // Initialize calculator
    const calculator = new CompactCalculator();
    
    // Make calculator globally available for debugging
    window.calculator = calculator;
});