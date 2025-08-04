// Configurações iniciais
const boardSize = 5;
const gameBoard = document.getElementById('game-board');
const messageElement = document.getElementById('message');

// Posição inicial dos personagens
let boyPosition = { x: 0, y: 0 };
let girlPosition = { x: 4, y: 4 };

// Definindo as posições dos obstáculos (linhas e colunas)
// Agora eles serão gerados aleatoriamente
let obstacles = [];

// Array para guardar as células do tabuleiro
let tiles = [];

// Função para criar o tabuleiro
function createBoard() {
    gameBoard.innerHTML = ''; // Limpa o tabuleiro antes de criar
    tiles = []; // Limpa o array de células
    for (let i = 0; i < boardSize * boardSize; i++) {
        const tile = document.createElement('div');
        tile.classList.add('tile');
        gameBoard.appendChild(tile);
        tiles.push(tile);
    }
}

// Função para gerar obstáculos aleatoriamente
function generateRandomObstacles(numObstacles) {
    obstacles = []; // Limpa os obstáculos existentes
    let placed = 0;
    while (placed < numObstacles) {
        const newX = Math.floor(Math.random() * boardSize);
        const newY = Math.floor(Math.random() * boardSize);

        // Garante que o obstáculo não caia no menino, na menina ou em outro obstáculo
        const isBoy = (newX === boyPosition.x && newY === boyPosition.y);
        const isGirl = (newX === girlPosition.x && newY === girlPosition.y);
        const isExistingObstacle = obstacles.some(obs => obs.x === newX && obs.y === newY);

        if (!isBoy && !isGirl && !isExistingObstacle) {
            obstacles.push({ x: newX, y: newY });
            placed++;
        }
    }
}

// Função para desenhar os personagens e obstáculos no tabuleiro
function drawGame() {
    // Limpa todos os personagens e obstáculos do tabuleiro
    tiles.forEach(tile => {
        tile.innerHTML = '';
        tile.classList.remove('obstacle'); // Remove a classe de obstáculo para redesenhar
    });

    // Calcula o índice (posição no array) com base na coordenada x, y
    const boyIndex = boyPosition.y * boardSize + boyPosition.x;
    const girlIndex = girlPosition.y * boardSize + girlPosition.x;

    // Desenha os obstáculos
    obstacles.forEach(obs => {
        const obsIndex = obs.y * boardSize + obs.x;
        if (tiles[obsIndex]) { // Garante que o índice existe
            tiles[obsIndex].classList.add('obstacle'); // Adiciona uma classe para estilizar o obstáculo
            tiles[obsIndex].innerHTML = '🧱'; // Adiciona um emoji de parede
        }
    });

    // Desenha os personagens
    tiles[boyIndex].innerHTML = '👦';
    tiles[girlIndex].innerHTML = '👧';
}

// Função para mover o jogador
function movePlayer(direction) {
    const nextPosition = { ...boyPosition }; // Guarda a próxima posição hipotética

    switch (direction) {
        case 'cima':
            nextPosition.y--;
            break;
        case 'baixo':
            nextPosition.y++;
            break;
        case 'esquerda':
            nextPosition.x--;
            break;
        case 'direita':
            nextPosition.x++;
            break;
    }

    // Verifica se a próxima posição está dentro do tabuleiro
    if (nextPosition.x >= 0 && nextPosition.x < boardSize &&
        nextPosition.y >= 0 && nextPosition.y < boardSize) {

        // Verifica se a próxima posição é um obstáculo
        const obstacleIndex = obstacles.findIndex(obs =>
            obs.x === nextPosition.x && obs.y === nextPosition.y
        );

        if (obstacleIndex !== -1) {
            // Se for um obstáculo, remove ele do array de obstáculos
            obstacles.splice(obstacleIndex, 1);
            messageElement.textContent = 'Você esmagou um obstáculo! 💪';
            // Atualiza a posição do menino, mesmo se for um obstáculo, para ele "passar por cima"
            boyPosition = nextPosition;
        } else {
            // Se não for um obstáculo, move o menino normalmente
            boyPosition = nextPosition;
            // Limpa a mensagem se não houver um novo evento de colisão
            if (messageElement.textContent === 'Você esmagou um obstáculo! 💪') {
                messageElement.textContent = '';
            }
        }
    } else {
        messageElement.textContent = 'Você não pode sair do tabuleiro!';
    }

    // Redesenha o jogo e verifica se ganhou
    drawGame();
    checkWin();
}

// Função para verificar se o jogo terminou
function checkWin() {
    if (boyPosition.x === girlPosition.x && boyPosition.y === girlPosition.y) {
        messageElement.textContent = 'Amo Muito Você !! ❤️';
        // Desabilita os botões e os controles do teclado
        document.querySelectorAll('#controls button').forEach(button => {
            button.disabled = true;
        });
        document.removeEventListener('keydown', handleKeyPress); // Remove o listener do teclado

        // Opcional: Adiciona um botão para reiniciar o jogo
        const restartButton = document.createElement('button');
        restartButton.textContent = 'Jogar Novamente';
        restartButton.onclick = () => {
            resetGame();
        };
        const controlsDiv = document.getElementById('controls');
        // Remove qualquer botão de reiniciar existente antes de adicionar um novo
        const existingRestartButton = controlsDiv.querySelector('#restart-button');
        if (existingRestartButton) {
            controlsDiv.removeChild(existingRestartButton);
        }
        restartButton.id = 'restart-button'; // Dá um ID para facilitar a remoção
        controlsDiv.appendChild(restartButton);
    } else {
        // Se a mensagem atual é "Você não pode sair do tabuleiro!", não a sobrescreva
        if (messageElement.textContent !== 'Você não pode sair do tabuleiro!' &&
            messageElement.textContent !== 'Você esmagou um obstáculo! 💪') {
            messageElement.textContent = 'Continue a busca...';
        }
    }
}

// Função para resetar o jogo
function resetGame() {
    // Reabilita os botões
    document.querySelectorAll('#controls button').forEach(button => {
        button.disabled = false;
    });

    // Remove o botão de reiniciar, se existir
    const restartButton = document.getElementById('restart-button');
    if (restartButton) {
        restartButton.remove();
    }

    // Reinicia as posições dos personagens
    boyPosition = { x: 0, y: 0 };
    girlPosition = { x: boardSize - 1, y: boardSize - 1 }; // Garota no canto oposto

    // Re-inicializa os obstáculos aleatoriamente
    initializeGame();
    messageElement.textContent = ''; // Limpa a mensagem
}

// Controle de teclado
function handleKeyPress(event) {
    // Verifica se o jogo já terminou
    if (document.querySelectorAll('#controls button')[0].disabled) {
        return; // Sai da função se os botões estiverem desabilitados
    }

    switch (event.key) {
        case 'ArrowUp':
            movePlayer('cima');
            break;
        case 'ArrowDown':
            movePlayer('baixo');
            break;
        case 'ArrowLeft':
            movePlayer('esquerda');
            break;
        case 'ArrowRight':
            movePlayer('direita');
            break;
    }
    // Para prevenir que a rolagem da página aconteça com as setas
    event.preventDefault();
}

// Inicia o jogo
function initializeGame() {
    createBoard();
    generateRandomObstacles(4); // Gera 4 obstáculos aleatórios
    drawGame();
    // Adiciona o event listener para as teclas do teclado (se ainda não estiver adicionado)
    document.removeEventListener('keydown', handleKeyPress); // Remove para evitar duplicatas
    document.addEventListener('keydown', handleKeyPress);
    messageElement.textContent = 'Encontre a 👧!'; // Mensagem inicial
}

// Chama a função inicial quando a página carrega
initializeGame();