# Cyberpunk Password Generator

A terminal-style password generator with cyberpunk aesthetics and advanced features.

## Features

- **Random Password Generation**: Generate secure passwords with customizable parameters
- **Word-Based Generation**: Build passwords around your base word (keeps word intact)
- **Customizable Parameters**:
  - Password length (8-32 characters)
  - Uppercase letters (A-Z)
  - Lowercase letters (a-z) 
  - Numbers (0-9)
  - Symbols (!@#$%^&*()_+-=[]{}|;:,.<>?)
- **Security Strength Indicator**: Visual feedback for password strength
- **Cyberpunk UI**: Terminal-style interface with glitch effects and neon colors
- **Keyboard Shortcuts**:
  - `Ctrl+G`: Generate new random password
  - `Ctrl+C`: Copy password to clipboard

## Usage

### Random Generation
1. Configure your desired parameters
2. Click "RANDOM GENERATE" or press `Ctrl+G`
3. Copy the generated password

### Word-Based Generation
1. Enter your base word in the "Base Word" field
2. Configure parameters
3. Click "GENERATE FROM WORD"
4. Your word stays intact with extra characters added around it

## Technologies Used

- HTML5
- Tailwind CSS
- Vanilla JavaScript
- Cryptographically secure random generation

## Live Demo

Open `index.html` in your browser to use the password generator.

## Security

- Uses `crypto.getRandomValues()` for secure random generation
- No server-side storage - everything runs locally
- Passwords are generated on-demand and not saved anywhere

## License

MIT License
