let quizData = [];
let currentQuestion = 0;
let score = 0;
let wrongAnswers = [];

// Number of questions per game (chosen by the player on the menu screen)
let questionCount = 10;

// --------------------------- Choose number of questions

function setQuestionCount(count, clickedButton) {
    questionCount = count;

    // Highlight the selected option
    document.querySelectorAll("#countOptions button").forEach(btn => {
        btn.classList.toggle("selected", btn === clickedButton);
    });
}

// --------------------------- Load selected category

async function startGame(category) {

    try {
        const response = await fetch(`data/${category}.json`);

        if (!response.ok) {
            throw new Error(`Could not load "${category}" questions (${response.status})`);
        }

        quizData = await response.json();

    } catch (err) {
        alert(`Failed to load questions: ${err.message}`);
        return;
    }

    // Shuffle, then cap at the chosen number of questions
    // (if a category has fewer questions than chosen, all of them are used)
    quizData.sort(() => Math.random() - 0.5);
    quizData = quizData.slice(0, questionCount);

    currentQuestion = 0;
    score = 0;
    wrongAnswers = [];

    // Reset the score display for a fresh game
    document.getElementById("score").textContent = score;

    document.getElementById("countPicker").style.display = "none";
    document.getElementById("menu").style.display = "none";
    document.getElementById("menuHeader").style.display = "none";
    document.getElementById("menuImage").style.display = "none";
    document.getElementById("game").style.display = "block";

    loadQuestion();
}

// --------------------------- Display Questions

function loadQuestion() {

    const question = quizData[currentQuestion];

    // Update progress bar
    const progressPercent = (currentQuestion / quizData.length) * 100;
    document.getElementById("progressBar").style.width = progressPercent + "%";

    document.getElementById("questionNumber").textContent =
        `Question ${currentQuestion + 1} of ${quizData.length}`;

    // Swap question image
    const img = document.getElementById("questionImage");
    img.src = question.image;
    img.alt = question.question;

    document.getElementById("questionText").textContent =
        question.question;

    const choicesContainer = document.getElementById("choices");
    choicesContainer.innerHTML = "";

    question.choices.forEach(choice => {

        const button = document.createElement("button");
        button.textContent = choice;
        button.onclick = () => checkAnswer(choice);
        choicesContainer.appendChild(button);
    });

    document.getElementById("feedback").textContent = "";

    // Hide the Next button until this question has been answered
    document.getElementById("nextButton").style.display = "none";

    // Hide references until this question has been answered
    const references = document.getElementById("references");
    references.textContent = "";
    references.style.display = "none";
}

// --------------------------- Check Answers

function checkAnswer(selectedAnswer) {

    const question = quizData[currentQuestion];
    const feedback = document.getElementById("feedback");

    // Disable all buttons on first click to prevent multiple answers,
    // and highlight the correct answer green and a wrong pick red
    const buttons = document.querySelectorAll("#choices button");
    buttons.forEach(button => {
        button.disabled = true;

        if (button.textContent === question.answer) {
            button.classList.add("correct");
        } else if (button.textContent === selectedAnswer) {
            button.classList.add("incorrect");
        }
    });

    if (selectedAnswer === question.answer) {

        score++;
        feedback.textContent = "Correct!";

    } else {

        feedback.textContent = `Incorrect. Correct answer: ${question.answer}`;

        wrongAnswers.push({
            question: question.question,
            image: question.image,
            yourAnswer: selectedAnswer,
            correctAnswer: question.answer
        });
    }

    document.getElementById("score").textContent = score;

    // Reveal the references now that feedback has been given
    if (question.references) {
        const references = document.getElementById("references");
        references.textContent = `Reference: ${question.references}`;
        references.style.display = "block";
    }

    // Show the Next button (labelled "See Results" on the last question)
    const nextButton = document.getElementById("nextButton");
    nextButton.textContent =
        (currentQuestion + 1 < quizData.length) ? "Next" : "See Results";
    nextButton.style.display = "block";
}

// --------------------------- Next Question

function nextQuestion() {

    currentQuestion++;

    if (currentQuestion < quizData.length) {
        loadQuestion();
    } else {
        endGame();
    }
}

// --------------------------- End Quiz Early

function openEndQuizModal() {
    document.getElementById("endQuizModal").style.display = "flex";
}

function closeEndQuizModal() {
    document.getElementById("endQuizModal").style.display = "none";
}

function endQuizAndReturn() {
    // Reloading resets the quiz state and shows the main menu again
    location.reload();
}

// --------------------------- End Game

function endGame() {

    // Fill progress bar to 100% when done
    document.getElementById("progressBar").style.width = "100%";

    document.getElementById("game").style.display = "none";
    document.getElementById("results").style.display = "block";

    document.getElementById("finalScore").textContent =
        `You scored ${score} out of ${quizData.length}.`;

    const wrongContainer = document.getElementById("wrongAnswers");
    wrongContainer.innerHTML = "";

    if (wrongAnswers.length === 0) {

        wrongContainer.innerHTML = "<p>Perfect score — no missed questions!</p>";

    } else {

        wrongAnswers.forEach(item => {

            const div = document.createElement("div");
            div.className = "wrong-answer";
            div.innerHTML = `
                <p><strong>Q:</strong> ${item.question}</p>
                <p><strong>Your answer:</strong> ${item.yourAnswer}</p>
                <p><strong>Correct answer:</strong> ${item.correctAnswer}</p>
            `;
            wrongContainer.appendChild(div);
        });
    }
}
