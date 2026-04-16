/**
 * @file config.js
 * @description 游戏配置常量
 * @created 2026-04-16
 */

'use strict';

/**
 * 游戏状态枚举
 * @readonly
 * @enum {string}
 */
export const GAME_STATES = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER'
});

/**
 * 方向枚举
 * @readonly
 * @enum {string}
 */
export const DIRECTIONS = Object.freeze({
  UP: 'UP',
  DOWN: 'DOWN',
  LEFT: 'LEFT',
  RIGHT: 'RIGHT'
});

/**
 * 键盘按键映射
 * @readonly
 * @enum {string}
 */
export const KEY_MAPPINGS = Object.freeze({
  ArrowUp: DIRECTIONS.UP,
  ArrowDown: DIRECTIONS.DOWN,
  ArrowLeft: DIRECTIONS.LEFT,
  ArrowRight: DIRECTIONS.RIGHT,
  w: DIRECTIONS.UP,
  s: DIRECTIONS.DOWN,
  a: DIRECTIONS.LEFT,
  d: DIRECTIONS.RIGHT,
  W: DIRECTIONS.UP,
  S: DIRECTIONS.DOWN,
  A: DIRECTIONS.LEFT,
  D: DIRECTIONS.RIGHT
});

/**
 * 游戏配置
 * @readonly
 * @type {Object}
 */
export const GAME_CONFIG = Object.freeze({
  /** 游戏画布宽度（格子数） */
  GRID_WIDTH: 30,
  /** 游戏画布高度（格子数） */
  GRID_HEIGHT: 20,
  /** 每个格子的大小（像素） */
  CELL_SIZE: 20,
  /** 初始游戏速度（毫秒/帧） */
  INITIAL_SPEED: 150,
  /** 最小游戏速度 */
  MIN_SPEED: 50,
  /** 每吃一个食物减少的速度 */
  SPEED_DECREMENT: 5,
  /** 基础分数 */
  BASE_SCORE: 10
});

/**
 * 存储键名
 * @readonly
 * @enum {string}
 */
export const STORAGE_KEYS = Object.freeze({
  LEADERBOARD: 'snake_game_leaderboard',
  LAST_PLAYER: 'snake_game_last_player',
  SETTINGS: 'snake_game_settings'
});

/**
 * 排行榜配置
 * @readonly
 * @type {Object}
 */
export const LEADERBOARD_CONFIG = Object.freeze({
  /** 排行榜最大条目数 */
  MAX_ENTRIES: 10,
  /** 玩家ID最小长度 */
  MIN_PLAYER_ID_LENGTH: 3,
  /** 玩家ID最大长度 */
  MAX_PLAYER_ID_LENGTH: 20
});

/**
 * 验证规则
 * @readonly
 * @type {Object}
 */
export const VALIDATION_RULES = Object.freeze({
  /** 玩家ID正则表达式 */
  PLAYER_ID_PATTERN: /^[a-zA-Z0-9_]+$/,
  /** 玩家ID错误消息 */
  PLAYER_ID_ERROR: 'ID只能包含字母、数字和下划线'
});

/**
 * 调试模式
 * @readonly
 * @type {boolean}
 */
export const DEBUG_MODE = false;
