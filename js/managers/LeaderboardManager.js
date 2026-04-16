/**
 * @file LeaderboardManager.js
 * @description 排行榜管理器
 * @created 2026-04-16
 */

'use strict';

import { STORAGE_KEYS, LEADERBOARD_CONFIG, VALIDATION_RULES } from '../config.js';
import { StorageManager } from './StorageManager.js';
import { log, error, formatNumber } from '../utils.js';

/**
 * 排行榜管理器类
 * @class
 */
export class LeaderboardManager {
  /**
   * 创建排行榜管理器实例
   */
  constructor() {
    this._storage = new StorageManager();
    this._entries = [];
    this._maxEntries = LEADERBOARD_CONFIG.MAX_ENTRIES;

    this._load();
  }

  /**
   * 加载排行榜数据
   * @private
   */
  _load() {
    try {
      const data = this._storage.get(STORAGE_KEYS.LEADERBOARD, []);
      if (Array.isArray(data)) {
        this._entries = data.map(entry => ({
          id: entry.id || '',
          score: Number(entry.score) || 0,
          date: entry.date || new Date().toISOString()
        }));
        this._sort();
      }
      log('Leaderboard loaded, entries:', this._entries.length);
    } catch (e) {
      error('Failed to load leaderboard:', e);
      this._entries = [];
    }
  }

  /**
   * 保存排行榜数据
   * @private
   */
  _save() {
    try {
      this._storage.set(STORAGE_KEYS.LEADERBOARD, this._entries);
      log('Leaderboard saved');
    } catch (e) {
      error('Failed to save leaderboard:', e);
    }
  }

  /**
   * 排序排行榜
   * @private
   */
  _sort() {
    this._entries.sort((a, b) => b.score - a.score);
  }

  /**
   * 添加或更新排行榜条目
   * @param {string} playerId - 玩家ID
   * @param {number} score - 分数
   * @returns {Object} 更新结果
   */
  addEntry(playerId, score) {
    if (!playerId || typeof score !== 'number' || score < 0) {
      return { success: false, error: 'Invalid input' };
    }

    // 标准化玩家ID
    const normalizedId = playerId.trim().toUpperCase();

    // 查找是否已有该玩家的记录
    const existingIndex = this._entries.findIndex(
      entry => entry.id.toUpperCase() === normalizedId
    );

    let isNewRecord = false;
    let rank = -1;

    if (existingIndex !== -1) {
      // 更新最高分
      if (score > this._entries[existingIndex].score) {
        this._entries[existingIndex].score = score;
        this._entries[existingIndex].date = new Date().toISOString();
        isNewRecord = true;
      }
    } else {
      // 添加新记录
      this._entries.push({
        id: playerId.trim(),
        score: score,
        date: new Date().toISOString()
      });
      isNewRecord = true;
    }

    // 排序并限制数量
    this._sort();
    if (this._entries.length > this._maxEntries) {
      this._entries = this._entries.slice(0, this._maxEntries);
    }

    // 计算排名
    rank = this._entries.findIndex(
      entry => entry.id.toUpperCase() === normalizedId
    ) + 1;

    // 保存到存储
    this._save();

    log('Leaderboard entry added:', playerId, score, 'rank:', rank);

    return {
      success: true,
      isNewRecord,
      rank,
      totalEntries: this._entries.length
    };
  }

  /**
   * 获取排行榜条目
   * @param {number} [limit=10] - 限制数量
   * @returns {Array<Object>} 排行榜条目数组
   */
  getEntries(limit = 10) {
    return this._entries.slice(0, limit).map((entry, index) => ({
      rank: index + 1,
      id: entry.id,
      score: entry.score,
      date: entry.date,
      formattedScore: formatNumber(entry.score)
    }));
  }

  /**
   * 获取玩家排名
   * @param {string} playerId - 玩家ID
   * @returns {Object|null} 排名信息
   */
  getPlayerRank(playerId) {
    if (!playerId) return null;

    const normalizedId = playerId.trim().toUpperCase();
    const index = this._entries.findIndex(
      entry => entry.id.toUpperCase() === normalizedId
    );

    if (index === -1) {
      return null;
    }

    const entry = this._entries[index];
    return {
      rank: index + 1,
      id: entry.id,
      score: entry.score,
      date: entry.date,
      formattedScore: formatNumber(entry.score),
      isTopTen: index < 10
    };
  }

  /**
   * 检查分数是否能进入排行榜
   * @param {number} score - 分数
   * @returns {boolean} 是否能进入排行榜
   */
  canEnterLeaderboard(score) {
    if (this._entries.length < this._maxEntries) {
      return true;
    }
    const lowestScore = this._entries[this._entries.length - 1]?.score || 0;
    return score > lowestScore;
  }

  /**
   * 清除排行榜数据
   */
  clear() {
    this._entries = [];
    this._save();
    log('Leaderboard cleared');
  }

  /**
   * 获取排行榜统计信息
   * @returns {Object} 统计信息
   */
  getStats() {
    if (this._entries.length === 0) {
      return {
        totalEntries: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0
      };
    }

    const scores = this._entries.map(e => e.score);
    const total = scores.reduce((sum, s) => sum + s, 0);

    return {
      totalEntries: this._entries.length,
      averageScore: Math.floor(total / this._entries.length),
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores)
    };
  }
}

// 导入formatNumber函数
import { formatNumber } from '../utils.js';
