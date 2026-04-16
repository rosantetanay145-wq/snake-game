/**
 * @file Snake.js
 * @description 蛇类
 * @created 2026-04-16
 */

'use strict';

import { DIRECTIONS, GAME_CONFIG } from '../config.js';

/**
 * 蛇类
 * @class
 */
export class Snake {
  /**
   * 创建蛇实例
   * @param {number} gridWidth - 网格宽度
   * @param {number} gridHeight - 网格高度
   */
  constructor(gridWidth, gridHeight) {
    this._gridWidth = gridWidth;
    this._gridHeight = gridHeight;
    this._body = [];
    this._direction = DIRECTIONS.RIGHT;
    this._nextDirection = DIRECTIONS.RIGHT;
    this._growPending = 0;

    this._initialize();
  }

  /**
   * 初始化蛇的位置
   * @private
   */
  _initialize() {
    const startX = Math.floor(this._gridWidth / 2);
    const startY = Math.floor(this._gridHeight / 2);

    // 初始长度为3，朝向右
    this._body = [
      { x: startX, y: startY },       // 头部
      { x: startX - 1, y: startY },   // 身体
      { x: startX - 2, y: startY }    // 尾部
    ];

    this._direction = DIRECTIONS.RIGHT;
    this._nextDirection = DIRECTIONS.RIGHT;
    this._growPending = 0;
  }

  /**
   * 获取蛇的身体坐标
   * @returns {Array<{x: number, y: number}>} 蛇身坐标数组
   */
  getBody() {
    return this._body.map(segment => ({ ...segment }));
  }

  /**
   * 获取蛇头位置
   * @returns {{x: number, y: number}} 蛇头坐标
   */
  getHead() {
    return { ...this._body[0] };
  }

  /**
   * 获取当前方向
   * @returns {string} 当前方向
   */
  getDirection() {
    return this._direction;
  }

  /**
   * 设置下一个移动方向
   * @param {string} direction - 方向
   * @returns {boolean} 是否设置成功
   */
  setDirection(direction) {
    // 防止180度转向
    const opposites = {
      [DIRECTIONS.UP]: DIRECTIONS.DOWN,
      [DIRECTIONS.DOWN]: DIRECTIONS.UP,
      [DIRECTIONS.LEFT]: DIRECTIONS.RIGHT,
      [DIRECTIONS.RIGHT]: DIRECTIONS.LEFT
    };

    if (opposites[direction] === this._direction) {
      return false;
    }

    this._nextDirection = direction;
    return true;
  }

  /**
   * 移动蛇
   * @returns {{x: number, y: number}} 新的头部位置
   */
  move() {
    // 更新方向
    this._direction = this._nextDirection;

    // 计算新的头部位置
    const head = this._body[0];
    let newHead = { ...head };

    switch (this._direction) {
      case DIRECTIONS.UP:
        newHead.y -= 1;
        break;
      case DIRECTIONS.DOWN:
        newHead.y += 1;
        break;
      case DIRECTIONS.LEFT:
        newHead.x -= 1;
        break;
      case DIRECTIONS.RIGHT:
        newHead.x += 1;
        break;
      default:
        break;
    }

    // 将新头部添加到身体数组开头
    this._body.unshift(newHead);

    // 如果没有待增长，则移除尾部
    if (this._growPending > 0) {
      this._growPending -= 1;
    } else {
      this._body.pop();
    }

    return newHead;
  }

  /**
   * 增加蛇的长度
   * @param {number} amount - 增长的数量
   */
  grow(amount = 1) {
    this._growPending += amount;
  }

  /**
   * 检查蛇是否撞墙
   * @returns {boolean} 是否撞墙
   */
  checkWallCollision() {
    const head = this._body[0];
    return (
      head.x < 0 ||
      head.x >= this._gridWidth ||
      head.y < 0 ||
      head.y >= this._gridHeight
    );
  }

  /**
   * 检查蛇是否撞到自己
   * @returns {boolean} 是否撞到自己
   */
  checkSelfCollision() {
    const head = this._body[0];
    // 从第二个身体部分开始检查
    for (let i = 1; i < this._body.length; i += 1) {
      if (head.x === this._body[i].x && head.y === this._body[i].y) {
        return true;
      }
    }
    return false;
  }

  /**
   * 重置蛇到初始状态
   */
  reset() {
    this._initialize();
  }

  /**
   * 获取蛇的长度
   * @returns {number} 蛇的长度
   */
  getLength() {
    return this._body.length;
  }
}
