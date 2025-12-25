class PasswordGenerator {
    constructor() {
        this.passwordOutput = document.getElementById('passwordOutput');
        this.copyBtn = document.getElementById('copyBtn');
        this.generateBtn = document.getElementById('generateBtn');
        this.wordBasedBtn = document.getElementById('wordBasedBtn');
        this.randomBtn = document.getElementById('randomBtn');
        this.baseWord = document.getElementById('baseWord');
        this.passwordLength = document.getElementById('passwordLength');
        this.lengthValue = document.getElementById('lengthValue');
        this.strengthBar = document.getElementById('strengthBar');
        this.strengthText = document.getElementById('strengthText');
        this.lastGeneratedPassword = '';
        
        this.uppercaseCheckbox = document.getElementById('uppercase');
        this.lowercaseCheckbox = document.getElementById('lowercase');
        this.numbersCheckbox = document.getElementById('numbers');
        this.symbolsCheckbox = document.getElementById('symbols');
        
        this.charSets = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };
        
        this.init();
    }
    
    init() {
        this.wordBasedBtn.addEventListener('click', () => this.generateWordBasedPassword());
        this.randomBtn.addEventListener('click', () => this.generatePassword());
        this.copyBtn.addEventListener('click', () => this.copyPassword());
        this.passwordLength.addEventListener('input', () => this.updateLengthDisplay());
        
        [this.uppercaseCheckbox, this.lowercaseCheckbox, this.numbersCheckbox, this.symbolsCheckbox]
            .forEach(checkbox => checkbox.addEventListener('change', () => this.generatePassword()));
        
        this.generatePassword();
        this.addTerminalCursor();
    }
    
    updateLengthDisplay() {
        this.lengthValue.textContent = this.passwordLength.value;
        this.generatePassword();
    }
    
    getCharacterPool() {
        let pool = '';
        
        if (this.uppercaseCheckbox.checked) pool += this.charSets.uppercase;
        if (this.lowercaseCheckbox.checked) pool += this.charSets.lowercase;
        if (this.numbersCheckbox.checked) pool += this.charSets.numbers;
        if (this.symbolsCheckbox.checked) pool += this.charSets.symbols;
        
        return pool;
    }
    
    generatePassword() {
        const length = parseInt(this.passwordLength.value);
        const charPool = this.getCharacterPool();
        
        if (charPool === '') {
            this.showNotification('SYSTEM ERROR: Select at least one character type!', 'error');
            this.passwordOutput.value = 'ERROR: NO CHARSET';
            this.updateStrengthIndicator('');
            return;
        }
        
        let password = '';
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);
        
        for (let i = 0; i < length; i++) {
            password += charPool[array[i] % charPool.length];
        }
        
        password = this.ensureCharacterTypes(password, length);
        
        if (this.lastGeneratedPassword === password) {
            return this.generatePassword();
        }
        
        this.lastGeneratedPassword = password;
        this.displayPassword(password);
        this.updateStrengthIndicator(password);
    }
    
    ensureCharacterTypes(password, targetLength) {
        const requiredChars = [];
        
        if (this.uppercaseCheckbox.checked) {
            requiredChars.push(this.charSets.uppercase[Math.floor(Math.random() * this.charSets.uppercase.length)]);
        }
        if (this.lowercaseCheckbox.checked) {
            requiredChars.push(this.charSets.lowercase[Math.floor(Math.random() * this.charSets.lowercase.length)]);
        }
        if (this.numbersCheckbox.checked) {
            requiredChars.push(this.charSets.numbers[Math.floor(Math.random() * this.charSets.numbers.length)]);
        }
        if (this.symbolsCheckbox.checked) {
            requiredChars.push(this.charSets.symbols[Math.floor(Math.random() * this.charSets.symbols.length)]);
        }
        
        if (requiredChars.length > targetLength) {
            return this.generatePassword();
        }
        
        const passwordArray = password.split('');
        for (let i = 0; i < requiredChars.length; i++) {
            const randomIndex = Math.floor(Math.random() * passwordArray.length);
            passwordArray[randomIndex] = requiredChars[i];
        }
        
        return passwordArray.join('');
    }
    
    displayPassword(password) {
        this.passwordOutput.value = '';
        let index = 0;
        
        const typeInterval = setInterval(() => {
            if (index < password.length) {
                this.passwordOutput.value += password[index];
                index++;
            } else {
                clearInterval(typeInterval);
            }
        }, 50);
    }
    
    calculatePasswordStrength(password) {
        let strength = 0;
        const length = password.length;
        
        if (length >= 8) strength += 20;
        if (length >= 12) strength += 20;
        if (length >= 16) strength += 20;
        if (length >= 20) strength += 10;
        if (length >= 24) strength += 10;
        
        if (/[a-z]/.test(password)) strength += 10;
        if (/[A-Z]/.test(password)) strength += 10;
        if (/[0-9]/.test(password)) strength += 10;
        if (/[^a-zA-Z0-9]/.test(password)) strength += 10;
        
        return Math.min(strength, 100);
    }
    
    updateStrengthIndicator(password) {
        if (!password) {
            this.strengthBar.style.width = '0%';
            this.strengthText.textContent = 'NONE';
            this.strengthText.className = 'text-xs font-bold text-red-500';
            return;
        }
        
        const strength = this.calculatePasswordStrength(password);
        this.strengthBar.style.width = strength + '%';
        
        let strengthLevel = '';
        let strengthColor = '';
        
        if (strength < 30) {
            strengthLevel = 'WEAK';
            strengthColor = 'text-red-500';
        } else if (strength < 60) {
            strengthLevel = 'MEDIUM';
            strengthColor = 'text-yellow-500';
        } else if (strength < 80) {
            strengthLevel = 'STRONG';
            strengthColor = 'text-green-400';
        } else {
            strengthLevel = 'MAXIMUM';
            strengthColor = 'text-purple-400';
        }
        
        this.strengthText.textContent = strengthLevel;
        this.strengthText.className = `text-xs font-bold ${strengthColor}`;
    }
    
    async copyPassword() {
        const password = this.passwordOutput.value;
        
        if (!password || password === 'ERROR: NO CHARSET') {
            this.showNotification('SYSTEM ERROR: No password to copy!', 'error');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(password);
            this.showNotification('PASSWORD COPIED TO CLIPBOARD', 'success');
            this.animateCopyButton();
        } catch (err) {
            this.passwordOutput.select();
            document.execCommand('copy');
            this.showNotification('PASSWORD COPIED TO CLIPBOARD', 'success');
            this.animateCopyButton();
        }
    }
    
    animateCopyButton() {
        const originalText = this.copyBtn.textContent;
        this.copyBtn.textContent = 'COPIED!';
        this.copyBtn.className = 'bg-purple-600 text-white font-black px-4 py-2 rounded transition-colors uppercase text-xs';
        
        setTimeout(() => {
            this.copyBtn.textContent = originalText;
            this.copyBtn.className = 'bg-green-600 text-black font-black px-4 py-2 rounded hover:bg-green-400 transition-colors uppercase text-xs';
        }, 1500);
    }
    
    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? 'rgba(0,255,65,0.9)' : 'rgba(255,0,0,0.9)'};
            color: #000;
            font-weight: bold;
            border: 2px solid ${type === 'success' ? '#00ff41' : '#ff0000'};
            z-index: 1000;
            animation: slideIn 0.3s ease;
            font-family: 'Courier New', monospace;
            text-transform: uppercase;
            font-size: 12px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    addTerminalCursor() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            #passwordOutput::after {
                content: '_';
                animation: blink 1s infinite;
                color: #00ff41;
            }
            @keyframes blink {
                0%, 50% { opacity: 1; }
                51%, 100% { opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    generateWordBasedPassword() {
        const baseWord = this.baseWord.value.trim();
        
        if (!baseWord) {
            this.showNotification('SYSTEM ERROR: Enter a base word!', 'error');
            return;
        }
        
        const length = parseInt(this.passwordLength.value);
        const charPool = this.getCharacterPool();
        
        if (charPool === '') {
            this.showNotification('SYSTEM ERROR: Select at least one character type!', 'error');
            this.passwordOutput.value = 'ERROR: NO CHARSET';
            this.updateStrengthIndicator('');
            return;
        }
        
        let password = baseWord;
        
        if (password.length < length) {
            const remainingLength = length - password.length;
            const array = new Uint32Array(remainingLength);
            crypto.getRandomValues(array);
            
            let extraChars = '';
            for (let i = 0; i < remainingLength; i++) {
                extraChars += charPool[array[i] % charPool.length];
            }
            
            const addToLeft = Math.random() > 0.5;
            if (addToLeft) {
                password = extraChars + password;
            } else {
                password = password + extraChars;
            }
        } else if (password.length > length) {
            password = password.substring(0, length);
        }
        
        if (this.lastGeneratedPassword === password) {
            return this.generateWordBasedPassword();
        }
        
        this.lastGeneratedPassword = password;
        this.displayPassword(password);
        this.updateStrengthIndicator(password);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PasswordGenerator();
});

document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'g') {
        e.preventDefault();
        document.getElementById('randomBtn').click();
    }
    if (e.ctrlKey && e.key === 'c' && document.activeElement.id !== 'passwordOutput') {
        e.preventDefault();
        document.getElementById('copyBtn').click();
    }
});
