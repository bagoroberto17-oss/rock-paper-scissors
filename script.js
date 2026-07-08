// ========== اتصال به تلگرام ==========
let tg = window.Telegram?.WebApp || null;

// ========== وضعیت بازی ==========
let playerScore = 0;
let botScore = 0;
let isPlaying = false;

// ========== عناصر DOM ==========
const playerScoreEl = document.getElementById('playerScore');
const botScoreEl = document.getElementById('botScore');
const resultText = document.getElementById('resultText');
const playerChoiceDisplay = document.getElementById('playerChoiceDisplay');
const botChoiceDisplay = document.getElementById('botChoiceDisplay');
const resetBtn = document.getElementById('resetBtn');
const userNameEl = document.getElementById('userName');

// ========== تنظیمات اولیه ==========
function init() {
    // گرفتن اطلاعات کاربر از تلگرام
    if (tg) {
        tg.ready();
        const user = tg.initDataUnsafe?.user;
        if (user) {
            userNameEl.textContent = user.first_name || 'کاربر';
        }
        
        // تنظیم دکمه اصلی تلگرام (اختیاری)
        tg.MainButton?.setText('بازی جدید');
        tg.MainButton?.onClick(resetGame);
    }
    
    resetGame();
}

// ========== منطق بازی ==========
function playGame(playerChoice) {
    if (isPlaying) return;
    isPlaying = true;

    const choices = ['rock', 'paper', 'scissors'];
    const emojis = {
        rock: '✊',
        paper: '✋',
        scissors: '✌️'
    };
    const names = {
        rock: 'سنگ',
        paper: 'کاغذ',
        scissors: 'قیچی'
    };

    // انتخاب ربات
    const botChoice = choices[Math.floor(Math.random() * 3)];
    
    // نمایش انتخاب‌ها با انیمیشن
    playerChoiceDisplay.textContent = emojis[playerChoice];
    botChoiceDisplay.textContent = emojis[botChoice];
    playerChoiceDisplay.className = 'choice-display pop';
    botChoiceDisplay.className = 'choice-display pop';

    // تعیین برنده
    let result = '';
    let resultColor = '#f5c842';
    
    if (playerChoice === botChoice) {
        result = '🤝 مساوی!';
        resultColor = '#aad0e8';
    } else if (
        (playerChoice === 'rock' && botChoice === 'scissors') ||
        (playerChoice === 'paper' && botChoice === 'rock') ||
        (playerChoice === 'scissors' && botChoice === 'paper')
    ) {
        result = '🎉 تو برنده شدی!';
        resultColor = '#4ecca3';
        playerScore++;
        playerScoreEl.textContent = playerScore;
        
        // ارسال امتیاز به تلگرام (اختیاری)
        if (tg) {
            tg.sendData(JSON.stringify({
                action: 'score_update',
                player_score: playerScore,
                bot_score: botScore
            }));
        }
    } else {
        result = '💔 ربات برنده شد!';
        resultColor = '#e94560';
        botScore++;
        botScoreEl.textContent = botScore;
    }

    resultText.textContent = result;
    resultText.style.color = resultColor;
    
    // لرزش در صورت باخت
    if (result.includes('ربات')) {
        botChoiceDisplay.classList.add('shake');
        setTimeout(() => botChoiceDisplay.classList.remove('shake'), 400);
    }
    
    // فعال کردن دکمه بازی جدید
    setTimeout(() => {
        isPlaying = false;
    }, 500);
}

// ========== ریست بازی ==========
function resetGame() {
    playerScore = 0;
    botScore = 0;
    playerScoreEl.textContent = '0';
    botScoreEl.textContent = '0';
    resultText.textContent = 'یک گزینه رو انتخاب کن!';
    resultText.style.color = '#ffffff';
    playerChoiceDisplay.textContent = '🤖';
    botChoiceDisplay.textContent = '🤖';
    isPlaying = false;
    
    if (tg) {
        tg.sendData(JSON.stringify({
            action: 'reset'
        }));
    }
}

// ========== رویدادها ==========
document.querySelectorAll('.choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const choice = btn.dataset.choice;
        playGame(choice);
        
        // لرزش لمسی (برای موبایل)
        if (navigator.vibrate) {
            navigator.vibrate(20);
        }
    });
});

resetBtn.addEventListener('click', resetGame);

// ========== شروع ==========
init();

// ========== مدیریت دکمه بازگشت در اندروید ==========
window.addEventListener('popstate', () => {
    if (tg) {
        tg.close();
    }
});