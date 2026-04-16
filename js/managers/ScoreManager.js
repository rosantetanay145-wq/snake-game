/**
 * @file ScoreManager.js
 * @description 分数管理器
 * @created 2026-04-16
 */

'use strict';

import { GAME_CONFIG } from '../config.js';

/**
 * 分数管理器类
 * @class
 */
export class ScoreManager {
  /**
   * 创建分数管理器实例
   */
  constructor() {
    this._currentScore = 0;
    this._highScore = 0;
    this._baseScore = GAME_CONFIG.BASE_SCORE;
    this._combo = 0;
    this._lastEatTime = 0;
    this._comboTimeout = 2000; // 2秒内吃到食物算连击
  }

  /**
   * 重置分数
   */
  reset() {
    this._currentScore = 0;
    this._combo = 0;
    this._lastEatTime = 0;
  }

  /**
   * 添加分数
   * @param {number} [basePoints] - 基础分数，不传则使用默认基础分
   * @param {string} [foodType='normal'] - 食物类型
   * @returns {Object} 得分详情
   */
  addScore(basePoints, foodType = 'normal') {
    const now = Date.now();
    const points = basePoints || this._baseScore;

    // 计算连击
    if (now - this._lastEatTime < this._comboTimeout) {
      this._combo += 1;
    } else {
      this._combo = 1;
    }
    this._lastEatTime = now;

    // 计算最终得分
    let finalScore = points;

    // 食物类型倍率
    const typeMultiplier = this._getTypeMultiplier(foodType);
    finalScore *= typeMultiplier;

    // 连击加成（每连击一次增加10%）
    const comboBonus = 1 + (this._combo - 1) * 0.1;
    finalScore *= comboBonus;

    // 取整
    finalScore = Math.floor(finalScore);

    // 累加到总分
    this._currentScore += finalScore;

    // 更新最高分
    if (this._currentScore > this._highScore) {
      this._highScore = this._currentScore;
    }

    return {
      basePoints: points,
      typeMultiplier,
      combo: this._combo,
      comboBonus,
      finalScore,
      totalScore: this._currentScore
    };
  }

  /**
   * 获取食物类型倍率
   * @private
   * @param {string} type - 食物类型
   * @returns {number} 倍率
   */
  _getTypeMultiplier(type) {
    const multipliers = {
      normal: 1,
      golden: 2,
      speed: 1.5
    };
    return multipliers[type] || 1;
  }

  /**
   * 获取当前分数
   * @returns {number} 当前分数
   */
  getCurrentScore() {
    return this._currentScore;
  }

  /**
   * 获取最高分
   * @returns {number} 最高分
   */
  getHighScore() {
    return this._highScore;
  }

  /**
   * 获取连击数
   * @returns {number} 连击数
   */
  getCombo() {
    return this._combo;
  }

  /**
   * 设置最高分
   * @param {number} score - 最高分
   */
  setHighScore(score) {
    this._highScore = Math.max(this._highScore, score);
  }
}
