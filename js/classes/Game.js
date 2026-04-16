/**
 * @file Game.js
 * @description 游戏主类
 * @created 2026-04-16
 */

'use strict';

import { GAME_STATES, GAME_CONFIG, DIRECTIONS } from '../config.js';
import { log, error } from '../utils.js';
import { Snake } from './Snake.js';
import { Food } from './Food.js';

/**
 * 游戏主类
 * @class
 */
export class Game {
  /**
   * 创建游戏实例
   * @param {HTMLCanvasElement} canvas - 游戏画布
   * @param {Object} options - 游戏选项
   */
  constructor(canvas, options = {}) {
    this._canvas = canvas;
    this._ctx = canvas.getContext('2d');
    this._options = options;

    // 游戏状态
    this._state = GAME_STATES.MENU;
    this._score = 0;
    this._speed = GAME_CONFIG.INITIAL_SPEED;
    this._lastUpdateTime = 0;
    this._accumulator = 0;

    // 游戏对象
    this._snake = null;
    this._food = null;

    // 动画帧ID
    this._animationId = null;

    // 事件回调
    this._onScoreChange = options.onScoreChange || null;
    this._onGameOver = options.onGameOver || null;
    this._onStateChange = options.onStateChange || null;

    // 绑定方法
    this._gameLoop = this._gameLoop.bind(this);

    // 初始化画布
    this._initCanvas();

    log('Game instance created');
  }

  /**
   * 初始化画布
   * @private
   */
  _initCanvas() {
    const { GRID_WIDTH, GRID_HEIGHT, CELL_SIZE } = GAME_CONFIG;
    this._canvas.width = GRID_WIDTH * CELL_SIZE;
    this._canvas.height = GRID_HEIGHT * CELL_SIZE;

    // 设置画布样式
    this._ctx.fillStyle = '#FAFAFA';
    this._ctx.fillRect(0, 0, this._canvas.width, this._canvas.height);
  }

  /**
   * 开始新游戏
   * @param {string} playerId - 玩家ID
   */
  start(playerId) {
    log('Starting new game for player:', playerId);

    // 重置游戏状态
    this._score = 0;
    this._speed = GAME_CONFIG.INITIAL_SPEED;
    this._accumulator = 0;

    // 创建蛇和食物
    this._snake = new Snake(GAME_CONFIG.GRID_WIDTH, GAME_CONFIG.GRID_HEIGHT);
    this._food = new Food(GAME_CONFIG.GRID_WIDTH, GAME_CONFIG.GRID_HEIGHT);
    this._food.generate(this._snake.getBody());

    // 设置游戏状态
    this._setState(GAME_STATES.PLAYING);

    // 通知分数变化
    this._notifyScoreChange();

    // 启动游戏循环
    this._lastUpdateTime = performance.now();
    this._animationId = requestAnimationFrame(this._gameLoop);

    log('Game started');
  }

  /**
   * 暂停游戏
   */
  pause() {
    if (this._state === GAME_STATES.PLAYING) {
      this._setState(GAME_STATES.PAUSED);
      log('Game paused');
    }
  }

  /**
   * 恢复游戏
   */
  resume() {
    if (this._state === GAME_STATES.PAUSED) {
      this._setState(GAME_STATES.PLAYING);
      this._lastUpdateTime = performance.now();
      this._animationId = requestAnimationFrame(this._gameLoop);
      log('Game resumed');
    }
  }

  /**
   * 结束游戏
   */
  end() {
    log('Ending game');

    // 停止游戏循环
    if (this._animationId) {
      cancelAnimationFrame(this._animationId);
      this._animationId = null;
    }

    // 设置游戏状态
    this._setState(GAME_STATES.GAME_OVER);

    // 通知游戏结束
    if (this._onGameOver) {
      this._onGameOver({
        score: this._score,
        snakeLength: this._snake ? this._snake.getLength() : 0
      });
    }

    log('Game ended with score:', this._score);
  }

  /**
   * 游戏主循环
   * @private
   * @param {number} currentTime - 当前时间戳
   */
  _gameLoop(currentTime) {
    if (this._state !== GAME_STATES.PLAYING) {
      return;
    }

    // 计算时间差
    const deltaTime = currentTime - this._lastUpdateTime;
    this._lastUpdateTime = currentTime;
    this._accumulator += deltaTime;

    // 按游戏速度更新
    while (this._accumulator >= this._speed) {
      this._update();
      this._accumulator -= this._speed;
    }

    // 渲染
    this._render();

    // 继续下一帧
    this._animationId = requestAnimationFrame(this._gameLoop);
  }

  /**
   * 更新游戏逻辑
   * @private
   */
  _update() {
    if (!this._snake) return;

    // 移动蛇
    this._snake.move();

    // 检查碰撞
    if (this._snake.checkWallCollision() || this._snake.checkSelfCollision()) {
      this.end();
      return;
    }

    // 检查是否吃到食物
    const head = this._snake.getHead();
    if (this._food.isAtPosition(head.x, head.y)) {
      this._eatFood();
    }
  }

  /**
   * 吃到食物处理
   * @private
   */
  _eatFood() {
    const foodValue = this._food.getValue();

    // 增加分数
    this._addScore(foodValue);

    // 蛇增长
    this._snake.grow(1);

    // 加速
    this._increaseSpeed();

    // 生成新食物
    this._food.generate(this._snake.getBody());

    log('Food eaten, score added:', foodValue);
  }

  /**
   * 增加分数
   * @private
   * @param {number} points - 分数
   */
  _addScore(points) {
    this._score += points;
    this._notifyScoreChange();
  }

  /**
   * 增加游戏速度
   * @private
   */
  _increaseSpeed() {
    const { SPEED_DECREMENT, MIN_SPEED } = GAME_CONFIG;
    this._speed = Math.max(MIN_SPEED, this._speed - SPEED_DECREMENT);
  }

  /**
   * 渲染游戏画面
   * @private
   */
  _render() {
    const { CELL_SIZE } = GAME_CONFIG;
    const ctx = this._ctx;

    // 清空画布
    ctx.fillStyle = '#FAFAFA';
    ctx.fillRect(0, 0, this._canvas.width, this._canvas.height);

    // 绘制网格（可选，用于视觉辅助）
    this._drawGrid();

    // 绘制食物
    if (this._food) {
      this._drawFood(CELL_SIZE);
    }

    // 绘制蛇
    if (this._snake) {
      this._drawSnake(CELL_SIZE);
    }
  }

  /**
   * 绘制网格
   * @private
   */
  _drawGrid() {
    const { GRID_WIDTH, GRID_HEIGHT, CELL_SIZE } = GAME_CONFIG;
    const ctx = this._ctx;

    ctx.strokeStyle = 'rgba(224, 224, 224, 0.5)';
    ctx.lineWidth = 0.5;

    // 绘制垂直线
    for (let x = 0; x <= GRID_WIDTH; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, GRID_HEIGHT * CELL_SIZE);
      ctx.stroke();
    }

    // 绘制水平线
    for (let y = 0; y <= GRID_HEIGHT; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(GRID_WIDTH * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }
  }

  /**
   * 绘制蛇
   * @private
   * @param {number} cellSize - 格子大小
   */
  _drawSnake(cellSize) {
    const ctx = this._ctx;
    const body = this._snake.getBody();

    body.forEach((segment, index) => {
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;

      // 头部使用更深的颜色
      if (index === 0) {
        // 绘制头部
        ctx.fillStyle = '#388E3C';
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);

        // 绘制眼睛
        ctx.fillStyle = '#FFFFFF';
        const eyeSize = cellSize / 5;
        const eyeOffset = cellSize / 4;

        // 根据方向绘制眼睛位置
        const direction = this._snake.getDirection();
        let eye1X = x + eyeOffset;
        let eye1Y = y + eyeOffset;
        let eye2X = x + cellSize - eyeOffset - eyeSize;
        let eye2Y = y + eyeOffset;

        if (direction === 'UP') {
          eye1X = x + eyeOffset;
          eye1Y = y + eyeOffset;
          eye2X = x + cellSize - eyeOffset - eyeSize;
          eye2Y = y + eyeOffset;
        } else if (direction === 'DOWN') {
          eye1X = x + eyeOffset;
          eye1Y = y + cellSize - eyeOffset - eyeSize;
          eye2X = x + cellSize - eyeOffset - eyeSize;
          eye2Y = y + cellSize - eyeOffset - eyeSize;
        } else if (direction === 'LEFT') {
          eye1X = x + eyeOffset;
          eye1Y = y + eyeOffset;
          eye2X = x + eyeOffset;
          eye2Y = y + cellSize - eyeOffset - eyeSize;
        } else if (direction === 'RIGHT') {
          eye1X = x + cellSize - eyeOffset - eyeSize;
          eye1Y = y + eyeOffset;
          eye2X = x + cellSize - eyeOffset - eyeSize;
          eye2Y = y + cellSize - eyeOffset - eyeSize;
        }

        ctx.fillRect(eye1X, eye1Y, eyeSize, eyeSize);
        ctx.fillRect(eye2X, eye2Y, eyeSize, eyeSize);
      } else {
        // 身体部分
        const opacity = 1 - (index / body.length) * 0.5;
        ctx.fillStyle = `rgba(129, 199, 132, ${opacity})`;
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
      }
    });
  }

  /**
   * 绘制食物
   * @private
   * @param {number} cellSize - 格子大小
   */
  _drawFood(cellSize) {
    const ctx = this._ctx;
    const pos = this._food.getPosition();
    const color = this._food.getColor();
    const type = this._food.getType();

    const x = pos.x * cellSize;
    const y = pos.y * cellSize;

    // 绘制食物光晕效果
    if (type === 'golden') {
      const gradient = ctx.createRadialGradient(
        x + cellSize / 2, y + cellSize / 2, 0,
        x + cellSize / 2, y + cellSize / 2, cellSize
      );
      gradient.addColorStop(0, 'rgba(255, 215, 0, 0.6)');
      gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(x - cellSize / 2, y - cellSize / 2, cellSize * 2, cellSize * 2);
    } else if (type === 'speed') {
      const gradient = ctx.createRadialGradient(
        x + cellSize / 2, y + cellSize / 2, 0,
        x + cellSize / 2, y + cellSize / 2, cellSize
      );
      gradient.addColorStop(0, 'rgba(33, 150, 243, 0.5)');
      gradient.addColorStop(1, 'rgba(33, 150, 243, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(x - cellSize / 2, y - cellSize / 2, cellSize * 2, cellSize * 2);
    }

    // 绘制食物主体
    const padding = cellSize * 0.15;
    const size = cellSize - padding * 2;

    // 绘制圆形食物
    ctx.beginPath();
    ctx.arc(
      x + cellSize / 2,
      y + cellSize / 2,
      size / 2,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = color;
    ctx.fill();

    // 绘制高光效果
    ctx.beginPath();
    ctx.arc(
      x + cellSize / 2 - size * 0.15,
      y + cellSize / 2 - size * 0.15,
      size * 0.2,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fill();
  }

  /**
   * 改变蛇的移动方向
   * @param {string} direction - 方向
   * @returns {boolean} 是否成功改变方向
   */
  changeDirection(direction) {
    if (this._state !== GAME_STATES.PLAYING || !this._snake) {
      return false;
    }
    return this._snake.setDirection(direction);
  }

  /**
   * 获取当前游戏状态
   * @returns {string} 游戏状态
   */
  getState() {
    return this._state;
  }

  /**
   * 获取当前分数
   * @returns {number} 分数
   */
  getScore() {
    return this._score;
  }

  /**
   * 设置游戏状态
   * @private
   * @param {string} newState - 新状态
   */
  _setState(newState) {
    const oldState = this._state;
    this._state = newState;

    log('Game state changed:', oldState, '->', newState);

    if (this._onStateChange) {
      this._onStateChange(newState, oldState);
    }
  }

  /**
   * 通知分数变化
   * @private
   */
  _notifyScoreChange() {
    if (this._onScoreChange) {
      this._onScoreChange(this._score);
    }
  }

  /**
   * 销毁游戏实例
   */
  destroy() {
    log('Destroying game instance');

    // 停止游戏循环
    if (this._animationId) {
      cancelAnimationFrame(this._animationId);
      this._animationId = null;
    }

    // 清理引用
    this._snake = null;
    this._food = null;
    this._canvas = null;
    this._ctx = null;

    log('Game instance destroyed');
  }
}
