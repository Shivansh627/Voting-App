// Connect to Socket.IO server
const socket = io();

// Store user data
let currentUser = null;

// DOM Elements
const authForm = document.getElementById('auth-form');
const pollSection = document.getElementById('poll-section');
const authSection = document.getElementById('auth-section');
const pollForm = document.getElementById('poll-form');
const addOptionBtn = document.getElementById('add-option');
const optionsContainer = document.getElementById('options-container');
const activePoll = document.getElementById('active-poll');
const pollQuestion = document.getElementById('poll-question');
const pollOptions = document.getElementById('poll-options');

// Handle user registration
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        if (!response.ok) throw new Error('Registration failed');
        
        currentUser = await response.json();
        authSection.style.display = 'none';
        pollSection.style.display = 'block';
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

// Add new option input field
addOptionBtn.addEventListener('click', () => {
    const optionCount = optionsContainer.children.length + 1;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'option-input';
    input.placeholder = `Option ${optionCount}`;
    input.required = true;
    optionsContainer.appendChild(input);
});

// Handle poll creation
pollForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = document.getElementById('question').value;
    const optionInputs = document.getElementsByClassName('option-input');
    const options = Array.from(optionInputs).map(input => input.value);

    try {
        const response = await fetch('/api/polls', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question,
                options,
                creatorId: currentUser.id
            })
        });

        if (!response.ok) throw new Error('Failed to create poll');
        
        const poll = await response.json();
        displayPoll(poll);
        socket.emit('join-poll', poll.id);
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

// Display poll
function displayPoll(poll) {
    pollForm.reset();
    pollQuestion.textContent = poll.question;
    pollOptions.innerHTML = '';
    
    poll.options.forEach(option => {
        const optionElement = document.createElement('div');
        optionElement.className = 'poll-option';
        optionElement.textContent = option.text;
        optionElement.onclick = () => submitVote(option.id);
        pollOptions.appendChild(optionElement);
    });

    document.getElementById('create-poll').style.display = 'none';
    activePoll.style.display = 'block';
}

// Submit vote
async function submitVote(optionId) {
    try {
        const response = await fetch('/api/votes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUser.id,
                optionId
            })
        });

        if (!response.ok) throw new Error('Failed to submit vote');
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Handle real-time vote updates
socket.on('vote-update', (data) => {
    const options = pollOptions.children;
    data.options.forEach((option, index) => {
        if (options[index]) {
            options[index].textContent = `${option.text} (${option.votes} votes)`;
        }
    });
});