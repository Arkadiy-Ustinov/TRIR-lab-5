const ALPHABET = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя";
const MIN_POS = 0;
const SPEED_IDX = 3;
const REVERSE = -1;
const LATENCY = 20;
const COLLISION = 1;
const MAX_COUNT = 100;
const MAX_SIZE = 50;

var words = [];
var timer;

/**
 * Генерирует случайное целое число в заданном диапазоне
 * @param {number} min - Нижняя граница
 * @param {number} max - Верхняя граница
 * @returns {number} Случайное целое число
 */
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}

/**
 * Генерирует случайное число с плавающей точкой в заданном диапазоне
 * @param {number} min - Нижняя граница
 * @param {number} max - Верхняя граница
 * @returns {number} Случайное число с плавающей точкой
 */
function getRandomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

/**
 * Создает объект слова, задает ему стили и добавляет в массив
 * @param {string} text - Буква или слог которые будут отображаться
 * @param {number} size - Размер шрифта
 * @returns {void} Ничего не возвращает
 */
function createWord(text, size) {
    let screenWidth = $("#screen").width();
    let screenHeight = $("#screen").height();
    
    let word = $('<div class="moving-letter"></div>').text(text).css({
        'font-size': size + 'px',
        'left': getRandomInt(MIN_POS, screenWidth - (size * text.length / 2)) + 'px',
        'top': getRandomInt(MIN_POS, screenHeight - size) + 'px'
    });
    
    $("#screen").append(word);

    words.push({
        element: word,
        x: parseFloat(word.css('left')),
        y: parseFloat(word.css('top')),
        dx: getRandomFloat(REVERSE * SPEED_IDX, SPEED_IDX),
        dy: getRandomFloat(REVERSE * SPEED_IDX, SPEED_IDX),
        width: word.width(),
        height: word.height()
    });
}

/**
 * Обновляет координаты всех слов и проверяет столкновения
 * @returns {void} Ничего не возвращает
 */
function updateCoords() {
    let screenWidth = $("#screen").width();
    let screenHeight = $("#screen").height();

    for (let i = 0; i < words.length; i++) {
        let word = words[i]; 
        
        word.width = word.element.width(); 
        word.height = word.element.height();

        word.x += word.dx;
        word.y += word.dy;

        if (word.x <= MIN_POS) {
            word.x = MIN_POS + COLLISION;
            word.dx = Math.abs(word.dx);
        } else if (word.x + word.width >= screenWidth) {
            word.x = screenWidth - word.width - COLLISION;
            word.dx = REVERSE * Math.abs(word.dx);
        }

        if (word.y <= MIN_POS) {
            word.y = MIN_POS + COLLISION;
            word.dy = Math.abs(word.dy);
        } else if (word.y + word.height >= screenHeight) {
            word.y = screenHeight - word.height - COLLISION;
            word.dy = REVERSE * Math.abs(word.dy);
        }
        
        word.element.css({
            left: word.x + 'px',
            top: word.y + 'px'
        });
    }

    checkCollision();
}

/**
 * Проверяет столкновения между всеми парами слов. При столкновении объединяет их текст и удаляет лишний элемент
 * @returns {void} Ничего не возвращает
 */
function checkCollision() {
    for (let i = 0; i < words.length; i++) {
        for (let j = i + 1; j < words.length; j++) {
            let word1 = words[i];
            let word2 = words[j];

            if (word1.x < word2.x + word2.width &&
                word1.x + word1.width > word2.x &&
                word1.y < word2.y + word2.height &&
                word1.height + word1.y > word2.y) {
                
                let newText = word1.element.text() + word2.element.text();
                word1.element.text(newText);
                
                word2.element.remove();
                words.splice(j, 1);
                
                return; 
            }
        }
    }
}

/**
 * Запускает анимацию
 * @throws {Error} Выбрасывает исключение, если введены некорректные значения
 */
function start() {
    clearInterval(timer);
    $("#screen").empty();
    words = [];

    let count = parseInt($("#letterCount").val());
    let size = parseInt($("#fontSize").val());

    if (count <= 0 || size <= 0) {
        alert("Введите корректные данные");
        throw Error("Incorrect data");
    }

    if (count > MAX_COUNT) {
        alert(`Введите количество меньше ${MAX_COUNT}`);
        throw Error("Count is bigger than can be");
    }

    if (size > MAX_SIZE) {
        alert(`Введите размер шрифта меньше ${MAX_SIZE}`);
        throw Error("Size is bigger than can be");
    }

    for (let i = 0; i < count; i++) {            
        let randomLetter = ALPHABET[getRandomInt(0, ALPHABET.length)];
        createWord(randomLetter, size);
    }

    timer = setInterval(updateCoords, LATENCY);
}

/**
 * Разбирает текущие слова на отдельные буквы и пересоздает их
 * @throws {Error} Выбрасывает исключение, если введены некорректные значения
 */
function restart() {
        let size = parseInt($("#fontSize").val()); 

        if (size <= 0) {
            alert("Введите корректные данные");
            throw Error("Incorrect data");
        }

        if (size > MAX_SIZE) {
            alert(`Введите размер шрифта меньше ${MAX_SIZE}`);
            throw Error("Size is bigger than can be");
        }
        
        let allLetters = "";                         

        for (let i = 0; i < words.length; i++) {    
            allLetters += words[i].element.text();
        }

        $("#screen").empty();
        words = [];

        for (let j = 0; j < allLetters.length; j++) { 
            createWord(allLetters[j], size);
        }
    }

$(document).ready(function() {
    $("#btnStart").click(start);
    
    $("#btnRestart").click(restart);
});