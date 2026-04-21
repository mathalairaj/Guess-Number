# 🎯 Guess the Number

A clean, interactive number-guessing game built with vanilla HTML, CSS, and JavaScript. No frameworks, no dependencies — just the fundamentals.

---

## 🚀 How to Run

1. Download all three files into the **same folder**:
   ```
   guess-the-number/
   ├── index.html
   ├── style.css
   └── script.js
   ```

2. Double-click `index.html` to open it in your browser.  
   That's it — no server, no installs needed!

---

## 🎮 How to Play

- A random number between **1 and 100** is secretly chosen.
- Type your guess in the input field and click **Submit** (or press **Enter**).
- You'll get a hint: **Too High**, **Too Low**, or **Correct!**
- You have **10 attempts** — use them wisely!
- Click **New Game** at any time to restart.

### Bonus hints
The game also tells you how close you are:
| Message | Distance |
|---|---|
| 🔥 Burning hot! | Within 3 |
| 🌶 Very warm! | Within 8 |
| 😐 Getting warmer... | Within 15 |
| ❄️ Quite cold. | Within 25 |
| 🧊 Freezing! | Far away |

---

## 📁 File Overview

| File | Purpose |
|---|---|
| `index.html` | Page structure — all the elements |
| `style.css` | Visual styling — colors, fonts, layout |
| `script.js` | Game logic — random number, guessing, hints |

---

## ✨ Features

- 🎲 Random number generation each game
- 📊 10-attempt tracker with visual dot bar
- 💬 Color-coded feedback (red = too high, blue = too low, green = correct)
- 📋 Previous guesses displayed as chips
- 🔥 Hot/cold proximity hints
- 🎉 Confetti animation on win
- 📱 Responsive design for mobile
- ⌨️ Press Enter to submit a guess

---

## 🛠 Built With

- **HTML5** — semantic structure
- **CSS3** — custom properties, flexbox, keyframe animations
- **Vanilla JavaScript** — no libraries or frameworks

---

*Built as a portfolio project — feel free to fork and customize!*
