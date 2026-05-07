document.addEventListener('DOMContentLoaded', () => {
    const terminalBody = document.getElementById('terminal-body');
    
    const messages = [
        { type: 'user', text: '> add 24 MB SHCS A4 to cart' },
        { type: 'ai', text: 'precis › Added 24x M8 Socket Head Cap Screw (A4). Subtotal: $20.40.' },
        { type: 'user', text: '> place order, ship to Berlin facility' },
        { type: 'ai', text: 'precis › Order #A3F9C7 placed. ETA 3 days.' }
    ];

    let currentMsgIndex = 0;
    let currentCharIndex = 0;
    let currentElement = null;

    function typeWriter() {
        if (currentMsgIndex < messages.length) {
            const msg = messages[currentMsgIndex];
            
            if (currentCharIndex === 0) {
                currentElement = document.createElement('div');
                currentElement.className = msg.type === 'user' ? 'msg-user' : 'msg-ai';
                terminalBody.appendChild(currentElement);
            }

            if (currentCharIndex < msg.text.length) {
                currentElement.innerHTML = msg.text.substring(0, currentCharIndex + 1) + '<span class="typing-cursor"></span>';
                currentCharIndex++;
                terminalBody.scrollTop = terminalBody.scrollHeight;
                
                // Randomize typing speed slightly
                const typingSpeed = msg.type === 'user' ? Math.random() * 30 + 20 : Math.random() * 10 + 5;
                setTimeout(typeWriter, typingSpeed);
            } else {
                // Remove cursor from finished line
                currentElement.innerHTML = msg.text;
                
                currentMsgIndex++;
                currentCharIndex = 0;
                
                // Wait before starting next message
                const waitTime = msg.type === 'user' ? 800 : 1500;
                setTimeout(typeWriter, waitTime);
            }
        }
    }

    // Start typing effect after a short delay
    setTimeout(typeWriter, 1000);

    // Browse catalog button
    const browseCatalogBtn = document.querySelector('.btn-browse');
    if (browseCatalogBtn) {
        browseCatalogBtn.addEventListener('click', () => {
            window.location.href = 'products.html';
        });
    }
});
