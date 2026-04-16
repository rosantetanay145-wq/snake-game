/**
 * @file StorageManager.js
 * @description 存储管理器
 * @created 2026-04-16
 */

'use strict';

import { STORAGE_KEYS } from '../config.js';
import { log, error, debounce } from '../utils.js';

/**
 * 存储管理器类
 * @class
 */
export class StorageManager {
  /**
   * 创建存储管理器实例
   */
  constructor() {
    this._pendingWrites = new Map();
    this._writeTimeout = null;
    this._debouncedWrite = debounce(this._flushWrites.bind(this), 100);

    // 检查存储可用性
    this._isAvailable = this._checkAvailability();

    if (this._isAvailable) {
      log('StorageManager initialized');
    } else {
      error('localStorage is not available');
    }
  }

  /**
   * 检查存储是否可用
   * @private
   * @returns {boolean} 是否可用
   */
  _checkAvailability() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * 获取存储项
   * @param {string} key - 键名
   * @param {*} [defaultValue=null] - 默认值
   * @returns {*} 存储的值
   */
  get(key, defaultValue = null) {
    if (!this._isAvailable) {
      return defaultValue;
    }

    try {
      const value = localStorage.getItem(key);
      if (value === null) {
        return defaultValue;
      }
      return JSON.parse(value);
    } catch (e) {
      error('Failed to get item from storage:', key, e);
      return defaultValue;
    }
  }

  /**
   * 设置存储项
   * @param {string} key - 键名
   * @param {*} value - 值
   */
  set(key, value) {
    if (!this._isAvailable) {
      return;
    }

    // 添加到待写入队列
    this._pendingWrites.set(key, value);
    this._debouncedWrite();
  }

  /**
   * 立即写入所有待写入的数据
   * @private
   */
  _flushWrites() {
    if (!this._isAvailable || this._pendingWrites.size === 0) {
      return;
    }

    this._pendingWrites.forEach((value, key) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        if (e.name === 'QuotaExceededError') {
          error('Storage quota exceeded');
          // 尝试清理旧数据
          this._cleanOldData();
        } else {
          error('Failed to set item in storage:', key, e);
        }
      }
    });

    this._pendingWrites.clear();
    log('Storage writes flushed');
  }

  /**
   * 清理旧数据
   * @private
   */
  _cleanOldData() {
    // 清理排行榜中较低分数的记录
    const leaderboard = this.get(STORAGE_KEYS.LEADERBOARD, []);
    if (leaderboard.length > 10) {
      const trimmed = leaderboard.slice(0, 10);
      localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(trimmed));
    }
  }

  /**
   * 移除存储项
   * @param {string} key - 键名
   */
  remove(key) {
    if (!this._isAvailable) {
      return;
    }

    try {
      localStorage.removeItem(key);
    } catch (e) {
      error('Failed to remove item from storage:', key, e);
    }
  }

  /**
   * 清空所有存储
   */
  clear() {
    if (!this._isAvailable) {
      return;
    }

    try {
      localStorage.clear();
      log('Storage cleared');
    } catch (e) {
      error('Failed to clear storage:', e);
    }
  }

  /**
   * 获取存储是否可用
   * @returns {boolean} 是否可用
   */
  isAvailable() {
    return this._isAvailable;
  }
}
