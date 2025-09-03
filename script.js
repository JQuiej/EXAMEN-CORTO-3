// --- CONFIGURACIÓN INICIAL ---

// Seleccionamos el canvas y el marcador de puntuación del HTML
const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Tamaño de cada bloque en el tablero
const BLOCK_SIZE = 20;
// Número de filas y columnas del tablero
const ROWS = canvas.height / BLOCK_SIZE; // 400 / 20 = 20
const COLS = canvas.width / BLOCK_SIZE;  // 240 / 20 = 12

// Variable para la puntuación
let score = 0;

// El tablero del juego (una matriz 2D llena de ceros)
let board = createBoard();

// --- PIEZAS (TETROMINÓS) ---

// Definimos las formas y colores de las piezas
const PIECES = [
    // Pieza I
    {
        shape: [
            [1, 1, 1, 1]
        ],
        color: 'cyan'
    },
    // Pieza O
    {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: 'yellow'
    },
    // Pieza T
    {
        shape: [
            [0, 1, 0],
            [1, 1, 1]
        ],
        color: 'purple'
    },
    // Pieza L
    {
        shape: [
            [0, 0, 1],
            [1, 1, 1]
        ],
        color: 'orange'
    },
    // Pieza J
    {
        shape: [
            [1, 0, 0],
            [1, 1, 1]
        ],
        color: 'blue'
    },
    // Pieza S
    {
        shape: [
            [0, 1, 1],
            [1, 1, 0]
        ],
        color: 'green'
    },
    // Pieza Z
    {
        shape: [
            [1, 1, 0],
            [0, 1, 1]
        ],
        color: 'red'
    }
];


// La pieza que está cayendo actualmente
let piece = createPiece();


// --- FUNCIONES PRINCIPALES ---

// Crea un tablero vacío (matriz llena de ceros)
function createBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

// Crea una nueva pieza aleatoria
function createPiece() {
    const randomIndex = Math.floor(Math.random() * PIECES.length);
    const newPiece = PIECES[randomIndex];

    return {
        shape: newPiece.shape,
        color: newPiece.color,
        x: Math.floor(COLS / 2) - Math.floor(newPiece.shape[0].length / 2),
        y: 0
    };
}


// Dibuja el estado actual del juego en el canvas
function draw() {
    // Limpia el canvas con el fondo negro
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);

    // Dibuja las piezas que ya han caído y están en el tablero
    board.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                // Relleno de color del bloque
                context.fillStyle = value;
                context.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);

                // Dibuja el contorno del bloque
                context.strokeStyle = '#000'; // Color del contorno (negro)
                context.lineWidth = 2;       // Ancho del contorno
                context.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        });
    });

    // Dibuja la pieza que está cayendo
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                // Relleno de color del bloque
                context.fillStyle = piece.color;
                context.fillRect((piece.x + x) * BLOCK_SIZE, (piece.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                
                // Dibuja el contorno del bloque
                context.strokeStyle = '#000'; // Color del contorno (negro)
                context.lineWidth = 2;       // Ancho del contorno
                context.strokeRect((piece.x + x) * BLOCK_SIZE, (piece.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
        });
    });
}


// Comprueba si hay colisión (con los bordes o con otras piezas)
function checkCollision() {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x] !== 0) {
                let newX = piece.x + x;
                let newY = piece.y + y;

                // Colisión con los bordes
                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return true;
                }
                // Colisión con otras piezas en el tablero
                if (newY >= 0 && board[newY][newX] !== 0) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Fija la pieza al tablero cuando toca el fondo o otra pieza
function solidifyPiece() {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[piece.y + y][piece.x + x] = piece.color;
            }
        });
    });
}

// Elimina las filas completas
function removeFullRows() {
    let rowsRemoved = 0;
    outer: for (let y = ROWS - 1; y >= 0; y--) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x] === 0) {
                continue outer;
            }
        }

        // Si la fila está completa, la eliminamos y añadimos una nueva vacía arriba
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        y++; // Volvemos a comprobar la misma fila
        rowsRemoved++;
    }

    // Actualizamos la puntuación
    if (rowsRemoved > 0) {
        score += rowsRemoved * 10;
        scoreElement.innerText = score;
    }
}

// Mueve la pieza hacia abajo
function drop() {
    piece.y++;
    if (checkCollision()) {
        piece.y--;
        solidifyPiece();
        removeFullRows();
        piece = createPiece(); // Nueva pieza
        
        // Comprobar si el juego ha terminado
        if (checkCollision()) {
            alert('¡Juego Terminado! Puntuación: ' + score);
            board = createBoard();
            score = 0;
            scoreElement.innerText = score;
        }
    }
}

// Rota la pieza
function rotatePiece() {
    // Algoritmo para rotar la matriz de la pieza
    const shape = piece.shape;
    const newShape = shape[0].map((_, colIndex) => shape.map(row => row[colIndex])).reverse();
    
    // Guardamos la forma original
    const originalShape = piece.shape;
    piece.shape = newShape;

    // Si la rotación causa una colisión, la revertimos
    if (checkCollision()) {
        piece.shape = originalShape;
    }
}


// --- CONTROL DE TECLADO ---

document.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
        piece.x--;
        if (checkCollision()) {
            piece.x++;
        }
    } else if (event.key === 'ArrowRight') {
        piece.x++;
        if (checkCollision()) {
            piece.x--;
        }
    } else if (event.key === 'ArrowDown') {
        drop();
    } else if (event.key === 'ArrowUp') { // Usamos flecha arriba para rotar
        rotatePiece();
    }
});


// --- BUCLE DEL JUEGO ---

let dropCounter = 0;
let lastTime = 0;

function update(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    if (dropCounter > 1000) { // La pieza cae cada 1000 ms (1 segundo)
        drop();
        dropCounter = 0;
    }

    draw();
    requestAnimationFrame(update);
}


// --- INICIAR JUEGO ---
update();