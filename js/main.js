/**
 * @file main.js
 * @description 程序入口
 * @created 2026-04-16
 */

'use strict';

import { GAME_STATES, LEADERBOARD_CONFIG, VALIDATION_RULES, STORAGE_KEYS } from './config.js';
import { log, error, formatNumber } from './utils.js';
import { Game } from './classes/Game.js';
import { ScoreManager } from './managers/ScoreManager.js';
import { LeaderboardManager } from './managers/LeaderboardManager.js';
import { StorageManager } from './managers/StorageManager.js';

/**
 * 游戏应用类
 * @class
 */
class SnakeGameApp {
  /**
   * 创建应用实例
   */
  constructor() {
    // DOM元素引用
    this._elements = {};

    // 管理器实例
    this._storage = null;
    this._scoreManager = null;
    this._leaderboard = null;
    this._game = null;

    // 当前玩家ID
    this._currentPlayerId = '';

    // 绑定方法
    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._handleStartClick = this._handleStartClick.bind(this);
    this._handlePauseClick = this._handlePauseClick.bind(this);
    this._handleQuitClick = this._handleQuitClick.bind(this);
    this._handleRestartClick = this._handleRestartClick.bind(this);
    this._handleHomeClick = this._handleHomeClick.bind(this);
  }

  /**
   * 初始化应用
   */
  init() {
    log('Initializing SnakeGameApp');

    // 初始化DOM元素引用
    this._initElements();

    // 初始化管理器
    this._initManagers();

    // 绑定事件
    this._bindEvents();

    // 加载排行榜
    this._updateLeaderboardUI();

    // 加载上次使用的玩家ID
    this._loadLastPlayerId();

    log('SnakeGameApp initialized');
  }

  /**
   * 初始化DOM元素引用
   * @private
   */
  _initElements() {
    this._elements = {
      // 屏幕
      startScreen: document.getElementById('start-screen'),
      gameScreen: document.getElementById('game-screen'),
      gameOverScreen: document.getElementById('game-over-screen'),

      // 开始屏幕元素
      playerIdInput: document.getElementById('player-id'),
      idError: document.getElementById('id-error'),
      startBtn: document.getElementById('start-btn'),

      // 游戏屏幕元素
      currentPlayer: document.getElementById('current-player'),
      currentScore: document.getElementById('current-score'),
      gameCanvas: document.getElementById('game-canvas'),
      pauseOverlay: document.getElementById('pause-overlay'),
      pauseBtn: document.getElementById('pause-btn'),
      quitBtn: document.getElementById('quit-btn'),

      // 游戏结束屏幕元素
      finalScore: document.getElementById('final-score'),
      finalRank: document.getElementById('final-rank'),
      restartBtn: document.getElementById('restart-btn'),
      homeBtn: document.getElementById('home-btn'),

      // 排行榜
      leaderboardList: document.getElementById('leaderboard-list')
    };
  }

  /**
   * 初始化管理器
   * @private
   */
  _initManagers() {
    this._storage = new StorageManager();
    this._scoreManager = new ScoreManager();
    this._leaderboard = new LeaderboardManager();
  }

  /**
   * 绑定事件
   * @private
   */
  _bindEvents() {
    // 键盘事件
    document.addEventListener('keydown', this._handleKeyDown);

    // 按钮事件
    this._elements.startBtn.addEventListener('click', this._handleStartClick);
    this._elements.pauseBtn.addEventListener('click', this._handlePauseClick);
    this._elements.quitBtn.addEventListener('click', this._handleQuitClick);
    this._elements.restartBtn.addEventListener('click', this._handleRestartClick);
    this._elements.homeBtn.addEventListener('click', this._handleHomeClick);

    // 输入框验证
    this._elements.playerIdInput.addEventListener('input', () => {
      this._clearError();
    });

    // 回车键开始游戏
    this._elements.playerIdInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this._handleStartClick();
      }
    });
  }

  /**
   * 处理键盘按下事件
   * @private
   * @param {KeyboardEvent} e - 键盘事件
   */
  _handleKeyDown(e) {
    // 防止方向键滚动页面
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
    }

    if (!this._game) return;

    // 空格键暂停/恢复
    if (e.key === ' ' || e.key === 'Spacebar') {
      if (this._game.getState() === GAME_STATES.PLAYING) {
        this._pauseGame();
      } else if (this._game.getState() === GAME_STATES.PAUSED) {
        this._resumeGame();
      }
      return;
    }

    // 方向键控制
    const keyMap = {
      ArrowUp: 'UP',
      ArrowDown: 'DOWN',
      ArrowLeft: 'LEFT',
      ArrowRight: 'RIGHT',
      w: 'UP',
      s: 'DOWN',
      a: 'LEFT',
      d: 'RIGHT',
      W: 'UP',
      S: 'DOWN',
      A: 'LEFT',
      D: 'RIGHT'
    };

    const direction = keyMap[e.key];
    if (direction) {
      this._game.changeDirection(direction);
    }
  }

  /**
   * 处理开始按钮点击
   * @private
   */
  _handleStartClick() {
    const playerId = this._elements.playerIdInput.value.trim();

    // 验证玩家ID
    const validation = this._validatePlayerId(playerId);
    if (!validation.valid) {
      this._showError(validation.error);
      return;
    }

    // 保存玩家ID
    this._currentPlayerId = playerId;
    this._saveLastPlayerId(playerId);

    // 创建游戏实例
    this._createGame();

    // 开始游戏
    this._game.start(playerId);

    // 更新UI
    this._updateGameUI();
    this._showScreen('game');
  }

  /**
   * 处理暂停按钮点击
   * @private
   */
  _handlePauseClick() {
    if (this._game.getState() === GAME_STATES.PLAYING) {
      this._pauseGame();
    } else if (this._game.getState() === GAME_STATES.PAUSED) {
      this._resumeGame();
    }
  }

  /**
   * 处理退出按钮点击
   * @private
   */
  _handleQuitClick() {
    if (confirm('确定要退出游戏吗？当前进度将不会保存。')) {
      this._endGame();
      this._showScreen('start');
    }
  }

  /**
   * 处理重新开始按钮点击
   * @private
   */
  _handleRestartClick() {
    if (this._game) {
      this._game.start(this._currentPlayerId);
      this._updateGameUI();
      this._showScreen('game');
    }
  }

  /**
   * 处理返回首页按钮点击
   * @private
   */
  _handleHomeClick() {
    this._showScreen('start');
    this._elements.playerIdInput.value = this._currentPlayerId;
  }

  /**
   * 暂停游戏
   * @private
   */
  _pauseGame() {
    this._game.pause();
    this._elements.pauseOverlay.hidden = false;
    this._elements.pauseBtn.textContent = '继续';
  }

  /**
   * 恢复游戏
   * @private
   */
  _resumeGame() {
    this._game.resume();
    this._elements.pauseOverlay.hidden = true;
    this._elements.pauseBtn.textContent = '暂停';
  }

  /**
   * 结束游戏
   * @private
   */
  _endGame() {
    if (this._game) {
      this._game.end();
      this._game.destroy();
      this._game = null;
    }
  }

  /**
   * 创建游戏实例
   * @private
   */
  _createGame() {
    // 销毁旧的游戏实例
    if (this._game) {
      this._game.destroy();
    }

    // 创建新的游戏实例
    this._game = new Game(this._elements.gameCanvas, {
      onScoreChange: (score) => {
        this._elements.currentScore.textContent = formatNumber(score);
      },
      onGameOver: (data) => {
        this._handleGameOver(data);
      },
      onStateChange: (newState, oldState) => {
        log('Game state changed:', oldState, '->', newState);
      }
    });
  }

  /**
   * 处理游戏结束
   * @private
   * @param {Object} data - 游戏结束数据
   */
  _handleGameOver(data) {
    const score = data.score;

    // 更新排行榜
    const result = this._leaderboard.addEntry(this._currentPlayerId, score);

    // 更新游戏结束界面
    this._elements.finalScore.textContent = formatNumber(score);
    this._elements.finalRank.textContent = result.rank > 0 ? `第 ${result.rank} 名` : '未上榜';

    // 更新排行榜显示
    this._updateLeaderboardUI();

    // 显示游戏结束界面
    this._showScreen('gameOver');
  }

  /**
   * 验证玩家ID
   * @private
   * @param {string} playerId - 玩家ID
   * @returns {Object} 验证结果
   */
  _validatePlayerId(playerId) {
    const { MIN_PLAYER_ID_LENGTH, MAX_PLAYER_ID_LENGTH } = LEADERBOARD_CONFIG;

    if (!playerId) {
      return { valid: false, error: '请输入玩家ID' };
    }

    if (playerId.length < MIN_PLAYER_ID_LENGTH) {
      return { valid: false, error: `ID长度至少为${MIN_PLAYER_ID_LENGTH}个字符` };
    }

    if (playerId.length > MAX_PLAYER_ID_LENGTH) {
      return { valid: false, error: `ID长度不能超过${MAX_PLAYER_ID_LENGTH}个字符` };
    }

    if (!VALIDATION_RULES.PLAYER_ID_PATTERN.test(playerId)) {
      return { valid: false, error: VALIDATION_RULES.PLAYER_ID_ERROR };
    }

    return { valid: true };
  }

  /**
   * 显示错误信息
   * @private
   * @param {string} message - 错误消息
   */
  _showError(message) {
    this._elements.idError.textContent = message;
    this._elements.playerIdInput.classList.add('start-panel__input--error');
  }

  /**
   * 清除错误信息
   * @private
   */
  _clearError() {
    this._elements.idError.textContent = '';
    this._elements.playerIdInput.classList.remove('start-panel__input--error');
  }

  /**
   * 加载上次使用的玩家ID
   * @private
   */
  _loadLastPlayerId() {
    try {
      const lastPlayerId = this._storage.get(STORAGE_KEYS.LAST_PLAYER, '');
      if (lastPlayerId) {
        this._elements.playerIdInput.value = lastPlayerId;
      }
    } catch (e) {
      error('Failed to load last player ID:', e);
    }
  }

  /**
   * 保存最后使用的玩家ID
   * @private
   * @param {string} playerId - 玩家ID
   */
  _saveLastPlayerId(playerId) {
    try {
      this._storage.set(STORAGE_KEYS.LAST_PLAYER, playerId);
    } catch (e) {
      error('Failed to save last player ID:', e);
    }
  }

  /**
   * 更新游戏界面
   * @private
   */
  _updateGameUI() {
    this._elements.currentPlayer.textContent = this._currentPlayerId;
    this._elements.currentScore.textContent = '0';
    this._elements.pauseOverlay.hidden = true;
    this._elements.pauseBtn.textContent = '暂停';
  }

  /**
   * 更新排行榜UI
   * @private
   */
  _updateLeaderboardUI() {
    const entries = this._leaderboard.getEntries(10);
    const listElement = this._elements.leaderboardList;

    if (entries.length === 0) {
      listElement.innerHTML = '<li class="leaderboard__empty">暂无数据，快来成为第一个玩家吧！</li>';
      return;
    }

    listElement.innerHTML = entries.map((entry, index) => `
      <li class="leaderboard__item ${entry.id.toUpperCase() === this._currentPlayerId.toUpperCase() ? 'leaderboard__item--highlight' : ''}">
        <div class="leaderboard__rank">
          <span class="leaderboard__rank-number ${index < 3 ? `leaderboard__rank-number--${index + 1}` : ''}">${index + 1}</span>
        </div>
        <span class="leaderboard__player-id">${escapeHtml(entry.id)}</span>
        <span class="leaderboard__score">${entry.formattedScore}分</span>
      </li>
    `).join('');
  }

  /**
   * 切换显示的屏幕
   * @private
   * @param {string} screen - 屏幕名称
   */
  _showScreen(screen) {
    // 隐藏所有屏幕
    this._elements.startScreen.hidden = true;
    this._elements.gameScreen.hidden = true;
    this._elements.gameOverScreen.hidden = true;

    // 显示指定屏幕
    switch (screen) {
      case 'start':
        this._elements.startScreen.hidden = false;
        break;
      case 'game':
        this._elements.gameScreen.hidden = false;
        break;
      case 'gameOver':
        this._elements.gameOverScreen.hidden = false;
        break;
      default:
        this._elements.startScreen.hidden = false;
    }
  }
}

/**
 * HTML转义函数
 * @param {string} text - 要转义的文本
 * @returns {string} 转义后的文本
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  const app = new SnakeGameApp();
  app.init();
});
