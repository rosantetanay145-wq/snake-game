/**
 * @file Food.js
 * @description 食物类
 * @created 2026-04-16
 */

'use strict';

/**
 * 食物类
 * @class
 */
export class Food {
  /**
   * 创建食物实例
   * @param {number} gridWidth - 网格宽度
   * @param {number} gridHeight - 网格高度
   */
  constructor(gridWidth, gridHeight) {
    this._gridWidth = gridWidth;
    this._gridHeight = gridHeight;
    this._position = { x: 0, y: 0 };
    this._type = 'normal';
    this._value = 10;
    this._color = '#F44336';
  }

  /**
   * 生成新的食物位置
   * @param {Array<{x: number, y: number}>} [occupiedPositions=[]] - 被占用的位置（蛇的身体）
   * @returns {{x: number, y: number}} 生成的位置
   */
  generate(occupiedPositions = []) {
    let position;
    let isValid = false;
    let attempts = 0;
    const maxAttempts = this._gridWidth * this._gridHeight * 2;

    // 创建占用位置的查找集合以提高性能
    const occupiedSet = new Set(
      occupiedPositions.map(pos => `${pos.x},${pos.y}`)
    );

    while (!isValid && attempts < maxAttempts) {
      attempts += 1;

      // 随机生成位置
      position = {
        x: Math.floor(Math.random() * this._gridWidth),
        y: Math.floor(Math.random() * this._gridHeight)
      };

      // 检查是否被占用
      const posKey = `${position.x},${position.y}`;
      if (!occupiedSet.has(posKey)) {
        isValid = true;
      }
    }

    if (!isValid) {
      // 如果没有找到有效位置（理论上不会发生），返回(0,0)
      position = { x: 0, y: 0 };
    }

    this._position = position;
    this._setTypeByChance();

    return position;
  }

  /**
   * 根据随机概率设置食物类型
   * @private
   */
  _setTypeByChance() {
    const rand = Math.random();

    if (rand < 0.05) {
      // 5% 概率出现金色食物（双倍分数）
      this._type = 'golden';
      this._value = 20;
      this._color = '#FFD700';
    } else if (rand < 0.1) {
      // 5% 概率出现蓝色食物（额外加速）
      this._type = 'speed';
      this._value = 15;
      this._color = '#2196F3';
    } else {
      // 90% 普通食物
      this._type = 'normal';
      this._value = 10;
      this._color = '#F44336';
    }
  }

  /**
   * 获取食物位置
   * @returns {{x: number, y: number}} 食物位置
   */
  getPosition() {
    return { ...this._position };
  }

  /**
   * 获取食物类型
   * @returns {string} 食物类型
   */
  getType() {
    return this._type;
  }

  /**
   * 获取食物分数值
   * @returns {number} 分数值
   */
  getValue() {
    return this._value;
  }

  /**
   * 获取食物颜色
   * @returns {string} 颜色值
   */
  getColor() {
    return this._color;
  }

  /**
   * 检查给定位置是否是食物位置
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @returns {boolean} 是否是食物位置
   */
  isAtPosition(x, y) {
    return this._position.x === x && this._position.y === y;
  }

  /**
   * 重置食物状态
   */
  reset() {
    this._position = { x: 0, y: 0 };
    this._type = 'normal';
    this._value = 10;
    this._color = '#F44336';
  }
}
