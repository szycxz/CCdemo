// 贪吃蛇游戏
class SnakeGame {
    constructor() {
        // 游戏常量
        this.GRID_WIDTH = 30;          // 网格宽度（格子数）
        this.GRID_HEIGHT = 20;         // 网格高度（格子数）
        this.BLOCK_SIZE = 20;          // 每个格子像素大小
        this.CANVAS_WIDTH = this.GRID_WIDTH * this.BLOCK_SIZE;   // 600
        this.CANVAS_HEIGHT = this.GRID_HEIGHT * this.BLOCK_SIZE; // 400

        // 颜色定义
        this.COLORS = {
            SNAKE_HEAD: '#4CAF50',     // 蛇头颜色
            SNAKE_BODY: '#8BC34A',     // 蛇身颜色
            FOOD: '#FF5252',           // 食物颜色
            GRID_LINE: 'rgba(255, 255, 255, 0.1)', // 网格线颜色
            BACKGROUND: '#111',        // 背景颜色
            TEXT: '#4CAF50'            // 文字颜色
        };

        // 皮肤定义
        this.SKINS = {
            classic: { id: 'classic', name: '经典绿', headColor: '#4CAF50', bodyColor: '#8BC34A', foodColor: '#FF5252', stemColor: '#8BC34A' },
            blue: { id: 'blue', name: '蓝色风暴', headColor: '#2196F3', bodyColor: '#64B5F6', foodColor: '#5C6BC0', stemColor: '#5C6BC0' },
            purple: { id: 'purple', name: '紫罗兰', headColor: '#9C27B0', bodyColor: '#CE93D8', foodColor: '#7B1FA2', stemColor: '#7B1FA2' },
            orange: { id: 'orange', name: '火焰橙', headColor: '#FF5722', bodyColor: '#FF8A65', foodColor: '#E65100', stemColor: '#4CAF50' },
            dark: { id: 'dark', name: '暗黑系', headColor: '#424242', bodyColor: '#757575', foodColor: '#1B1B1B', stemColor: '#424242' }
        };

        // 当前皮肤
        this.currentSkin = 'classic';

        // 游戏状态
        this.snake = [];               // 蛇身体坐标数组 [{x, y}]
        this.direction = 'right';      // 当前移动方向
        this.nextDirection = 'right';  // 下一个移动方向（防止180度转向）
        this.food = null;              // 食物位置 {x, y}
        this.score = 0;                // 当前分数
        this.highScore = 0;            // 最高分
        this.gameOver = false;         // 游戏结束标志
        this.isPaused = true;          // 暂停标志（初始为暂停状态）
        this.gameSpeed = 150;          // 游戏速度（毫秒/格）
        this.gameLoopId = null;        // 游戏循环ID
        this.startTime = null;         // 游戏开始时间
        this.currentTime = 0;          // 当前游戏时间（秒）

        // 画布元素
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        // UI元素
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.gameStatusElement = document.getElementById('game-status');
        this.snakeLengthElement = document.getElementById('snake-length');
        this.gameSpeedElement = document.getElementById('game-speed');
        this.finalScoreElement = document.getElementById('final-score');
        this.finalLengthElement = document.getElementById('final-length');
        this.gameTimeElement = document.getElementById('game-time');

        // 按钮元素
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.playAgainBtn = document.getElementById('play-again-btn');
        this.resumeBtn = document.getElementById('resume-btn');

        // 模态框
        this.gameOverModal = document.getElementById('game-over');
        this.pauseModal = document.getElementById('pause-modal');

        // 绑定事件
        this.bindEvents();

        // 初始化游戏
        this.init();
    }

    // 初始化游戏
    init() {
        // 初始化蛇（长度为3，水平放置）
        this.snake = [
            {x: 5, y: 10},  // 蛇头
            {x: 4, y: 10},  // 蛇身
            {x: 3, y: 10}   // 蛇尾
        ];

        // 重置游戏状态
        this.direction = 'right';
        this.nextDirection = 'right';
        this.gameOver = false;
        this.isPaused = true;
        this.score = 0;
        this.gameSpeed = 150;
        this.startTime = null;
        this.currentTime = 0;

        // 加载最高分
        this.loadHighScore();

        // 加载皮肤
        this.loadSkin();

        // 生成第一个食物
        this.generateFood();

        // 更新UI
        this.updateUI();

        // 绘制初始状态
        this.draw();

        // 更新游戏状态显示
        this.gameStatusElement.textContent = '等待开始';
    }

    // 绑定事件
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // 按钮事件
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.resumeBtn.addEventListener('click', () => this.togglePause());

        // 模态框点击事件（点击模态框外部不关闭）
        this.gameOverModal.addEventListener('click', (e) => {
            if (e.target === this.gameOverModal) {
                this.gameOverModal.style.display = 'none';
            }
        });

        this.pauseModal.addEventListener('click', (e) => {
            if (e.target === this.pauseModal) {
                this.pauseModal.style.display = 'none';
                this.togglePause();
            }
        });

        // 皮肤选择事件
        document.querySelectorAll('.skin-option').forEach(btn => {
            btn.addEventListener('click', () => {
                this.saveSkin(btn.dataset.skin);
            });
        });
    }

    // 处理键盘事件
    handleKeyDown(e) {
        if (this.gameOver) return;

        switch(e.key) {
            case 'ArrowUp':
                if (this.direction !== 'down') this.nextDirection = 'up';
                e.preventDefault();
                break;
            case 'ArrowDown':
                if (this.direction !== 'up') this.nextDirection = 'down';
                e.preventDefault();
                break;
            case 'ArrowLeft':
                if (this.direction !== 'right') this.nextDirection = 'left';
                e.preventDefault();
                break;
            case 'ArrowRight':
                if (this.direction !== 'left') this.nextDirection = 'right';
                e.preventDefault();
                break;
            case ' ':
                this.togglePause();
                e.preventDefault();
                break;
            case 'Enter':
                this.restartGame();
                e.preventDefault();
                break;
        }
    }

    // 开始游戏
    startGame() {
        if (this.gameOver) {
            this.restartGame();
            return;
        }

        if (this.isPaused) {
            this.isPaused = false;
            this.gameStatusElement.textContent = '进行中';
            this.startTime = Date.now();
            this.runGameLoop();
        }
    }

    // 切换暂停状态
    togglePause() {
        if (this.gameOver) return;

        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.gameStatusElement.textContent = '已暂停';
            this.pauseModal.style.display = 'flex';
            if (this.gameLoopId) {
                clearTimeout(this.gameLoopId);
                this.gameLoopId = null;
            }
        } else {
            this.gameStatusElement.textContent = '进行中';
            this.pauseModal.style.display = 'none';
            this.startTime = Date.now() - this.currentTime * 1000;
            this.runGameLoop();
        }
    }

    // 重新开始游戏
    restartGame() {
        // 清除游戏循环
        if (this.gameLoopId) {
            clearTimeout(this.gameLoopId);
            this.gameLoopId = null;
        }

        // 隐藏模态框
        this.gameOverModal.style.display = 'none';
        this.pauseModal.style.display = 'none';

        // 重新初始化游戏
        this.init();

        // 游戏状态为等待开始
        this.gameStatusElement.textContent = '等待开始';
        this.isPaused = true;
    }

    // 运行游戏循环
    runGameLoop() {
        if (this.gameOver || this.isPaused) return;

        // 更新游戏时间
        if (this.startTime) {
            this.currentTime = Math.floor((Date.now() - this.startTime) / 1000);
        }

        // 更新方向
        this.direction = this.nextDirection;

        // 移动蛇
        this.moveSnake();

        // 检查碰撞
        if (this.checkCollision(this.snake[0])) {
            this.gameOver = true;
            this.showGameOverModal();
            return;
        }

        // 绘制游戏
        this.draw();

        // 更新UI
        this.updateUI();

        // 继续游戏循环
        this.gameLoopId = setTimeout(() => this.runGameLoop(), this.gameSpeed);
    }

    // 移动蛇
    moveSnake() {
        // 获取蛇头位置
        const head = {...this.snake[0]};

        // 根据方向更新蛇头位置
        switch(this.direction) {
            case 'up': head.y--; break;
            case 'down': head.y++; break;
            case 'left': head.x--; break;
            case 'right': head.x++; break;
        }

        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            // 吃到食物，不删除尾部，生成新食物
            this.score += 10;
            this.generateFood();
            this.updateSpeed();
        } else {
            // 没吃到食物，删除尾部
            this.snake.pop();
        }

        // 在头部添加新位置
        this.snake.unshift(head);
    }

    // 检查碰撞
    checkCollision(head) {
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.GRID_WIDTH ||
            head.y < 0 || head.y >= this.GRID_HEIGHT) {
            return true;
        }

        // 检查自身碰撞（跳过头部）
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                return true;
            }
        }

        return false;
    }

    // 生成食物
    generateFood() {
        let food;
        let isOnSnake;

        do {
            isOnSnake = false;
            food = {
                x: Math.floor(Math.random() * this.GRID_WIDTH),
                y: Math.floor(Math.random() * this.GRID_HEIGHT)
            };

            // 检查食物是否在蛇身上
            for (const segment of this.snake) {
                if (food.x === segment.x && food.y === segment.y) {
                    isOnSnake = true;
                    break;
                }
            }
        } while (isOnSnake);

        this.food = food;
    }

    // 更新游戏速度
    updateSpeed() {
        // 每得50分速度增加10%，最小速度限制为50ms
        if (this.score >= 50 && this.score % 50 === 0) {
            this.gameSpeed = Math.max(50, Math.floor(this.gameSpeed * 0.9));
        }
    }

    // 加载最高分
    loadHighScore() {
        const savedHighScore = localStorage.getItem('snakeHighScore');
        if (savedHighScore) {
            this.highScore = parseInt(savedHighScore, 10);
        }
    }

    // 加载皮肤
    loadSkin() {
        const savedSkin = localStorage.getItem('snakeSkin');
        if (savedSkin && this.SKINS[savedSkin]) {
            this.currentSkin = savedSkin;
        }
    }

    // 保存皮肤
    saveSkin(skinId) {
        if (this.SKINS[skinId]) {
            this.currentSkin = skinId;
            localStorage.setItem('snakeSkin', skinId);
            this.updateSkinUI();
            this.draw();
        }
    }

    // 更新皮肤UI选中状态
    updateSkinUI() {
        document.querySelectorAll('.skin-option').forEach(btn => {
            if (btn.dataset.skin === this.currentSkin) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // 保存最高分
    saveHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore.toString());
        }
    }

    // 显示游戏结束模态框
    showGameOverModal() {
        this.saveHighScore();

        this.finalScoreElement.textContent = this.score;
        this.finalLengthElement.textContent = this.snake.length;
        this.gameTimeElement.textContent = this.currentTime;

        this.gameOverModal.style.display = 'flex';
        this.gameStatusElement.textContent = '游戏结束';
    }

    // 更新UI
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
        this.snakeLengthElement.textContent = this.snake.length;
        this.gameSpeedElement.textContent = `${this.gameSpeed}ms/格`;
    }

    // 绘制游戏
    draw() {
        // 清除画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格背景
        this.drawGrid();

        // 绘制蛇
        this.drawSnake();

        // 绘制食物
        this.drawFood();
    }

    // 绘制网格
    drawGrid() {
        this.ctx.strokeStyle = this.COLORS.GRID_LINE;
        this.ctx.lineWidth = 1;

        // 绘制垂直线
        for (let x = 0; x <= this.GRID_WIDTH; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.BLOCK_SIZE, 0);
            this.ctx.lineTo(x * this.BLOCK_SIZE, this.CANVAS_HEIGHT);
            this.ctx.stroke();
        }

        // 绘制水平线
        for (let y = 0; y <= this.GRID_HEIGHT; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.BLOCK_SIZE);
            this.ctx.lineTo(this.CANVAS_WIDTH, y * this.BLOCK_SIZE);
            this.ctx.stroke();
        }
    }

    // 绘制蛇
    drawSnake() {
        const skin = this.SKINS[this.currentSkin];

        // 绘制蛇身
        for (let i = 0; i < this.snake.length; i++) {
            const segment = this.snake[i];

            // 蛇头使用不同颜色
            const color = i === 0 ? skin.headColor : skin.bodyColor;

            this.ctx.fillStyle = color;
            this.ctx.fillRect(
                segment.x * this.BLOCK_SIZE,
                segment.y * this.BLOCK_SIZE,
                this.BLOCK_SIZE - 1,
                this.BLOCK_SIZE - 1
            );

            // 蛇头添加眼睛
            if (i === 0) {
                this.drawSnakeEyes(segment);
            }
        }
    }

    // 绘制蛇眼睛
    drawSnakeEyes(head) {
        const eyeSize = this.BLOCK_SIZE / 5;
        const eyeOffset = this.BLOCK_SIZE / 3;

        this.ctx.fillStyle = 'white';

        // 根据方向确定眼睛位置
        let leftEyeX, leftEyeY, rightEyeX, rightEyeY;

        switch(this.direction) {
            case 'right':
                leftEyeX = head.x * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                leftEyeY = head.y * this.BLOCK_SIZE + eyeOffset;
                rightEyeX = head.x * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                rightEyeY = head.y * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                break;
            case 'left':
                leftEyeX = head.x * this.BLOCK_SIZE + eyeOffset;
                leftEyeY = head.y * this.BLOCK_SIZE + eyeOffset;
                rightEyeX = head.x * this.BLOCK_SIZE + eyeOffset;
                rightEyeY = head.y * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                break;
            case 'up':
                leftEyeX = head.x * this.BLOCK_SIZE + eyeOffset;
                leftEyeY = head.y * this.BLOCK_SIZE + eyeOffset;
                rightEyeX = head.x * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                rightEyeY = head.y * this.BLOCK_SIZE + eyeOffset;
                break;
            case 'down':
                leftEyeX = head.x * this.BLOCK_SIZE + eyeOffset;
                leftEyeY = head.y * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                rightEyeX = head.x * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                rightEyeY = head.y * this.BLOCK_SIZE + this.BLOCK_SIZE - eyeOffset;
                break;
        }

        // 绘制眼睛
        this.ctx.beginPath();
        this.ctx.arc(leftEyeX, leftEyeY, eyeSize, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(rightEyeX, rightEyeY, eyeSize, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制瞳孔
        this.ctx.fillStyle = 'black';
        const pupilSize = eyeSize / 2;
        this.ctx.beginPath();
        this.ctx.arc(leftEyeX, leftEyeY, pupilSize, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(rightEyeX, rightEyeY, pupilSize, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // 绘制食物
    drawFood() {
        if (!this.food) return;

        const skin = this.SKINS[this.currentSkin];
        const centerX = this.food.x * this.BLOCK_SIZE + this.BLOCK_SIZE / 2;
        const centerY = this.food.y * this.BLOCK_SIZE + this.BLOCK_SIZE / 2;
        const radius = this.BLOCK_SIZE / 2 - 2;

        // 绘制食物
        this.ctx.fillStyle = skin.foodColor;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // 绘制食物茎
        this.ctx.fillStyle = skin.stemColor;
        this.ctx.fillRect(
            centerX - 1,
            this.food.y * this.BLOCK_SIZE + 2,
            2,
            5
        );

        // 绘制食物亮点
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(centerX - radius/3, centerY - radius/3, radius/4, 0, Math.PI * 2);
        this.ctx.fill();
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('load', () => {
    const game = new SnakeGame();
    window.snakeGame = game; // 暴露到全局，方便调试
});