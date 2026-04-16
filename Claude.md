# Claude.md - 贪吃蛇项目代码生成规范

> 本文件定义了贪吃蛇网页游戏项目的代码编写规范。
> 在实现项目功能时，所有生成的代码必须遵循以下规范。

---

## 1. 命名规范

### 1.1 文件命名
| 类型 | 规范 | 示例 |
|------|------|------|
| HTML | 小写+连字符 | `index.html`, `game-over.html` |
| CSS | 小写+连字符 | `main-style.css`, `game-board.css` |
| JS | 小写+连字符或驼峰式 | `game-logic.js`, `scoreManager.js` |

### 1.2 代码命名
| 类型 | 规范 | 示例 |
|------|------|------|
| 类 | PascalCase | `Snake`, `Food`, `GameBoard`, `ScoreManager` |
| 函数 | camelCase | `moveSnake`, `generateFood`, `updateScore` |
| 变量 | camelCase | `snakeBody`, `currentScore`, `gameSpeed` |
| 常量 | UPPER_SNAKE_CASE | `GRID_SIZE`, `CANVAS_WIDTH`, `INITIAL_SPEED` |
| 私有成员 | _camelCase | `_snakeState`, `_privateMethod` |

---

## 2. 文件组织规范

### 2.1 项目结构
```
snake-game/
├── index.html              # 主页面
├── css/
│   ├── reset.css           # CSS重置/规范化
│   ├── variables.css       # CSS变量定义
│   ├── main.css            # 主样式
│   └── components.css      # 组件样式
├── js/
│   ├── config.js           # 游戏配置常量
│   ├── utils.js            # 工具函数
│   ├── classes/
│   │   ├── Snake.js        # 蛇类
│   │   ├── Food.js         # 食物类
│   │   └── Game.js         # 游戏主类
│   ├── managers/
│   │   ├── ScoreManager.js # 分数管理
│   │   └── StorageManager.js # 存储管理
│   └── main.js             # 程序入口
└── assets/
    └── (静态资源文件)
```

### 2.2 文件内容顺序
1. 文件头注释（描述文件用途）
2. import/require 语句
3. 常量定义
4. 类/函数定义
5. 导出语句

---

## 3. 代码风格规范

### 3.1 基本规则
| 项目 | 规范 |
|------|------|
| 缩进 | 2个空格，不使用Tab |
| 行长度 | 每行不超过100个字符 |
| 括号 | K&R风格（Egyptian brackets）|
| 分号 | 必须使用 |
| 引号 | 单引号优先 |
| 尾随逗号 | 多行对象/数组末尾保留逗号 |

### 3.2 代码示例
```javascript
// 推荐：K&R括号风格 + 2空格缩进
if (condition) {
  doSomething();
} else {
  doSomethingElse();
}

// 推荐：使用const和let，不使用var
const MAX_SIZE = 100;
let currentScore = 0;

// 推荐：模板字符串
const message = `当前分数: ${score}`;

// 推荐：解构赋值
const { x, y } = position;
const [first, second] = scores;

// 推荐：箭头函数
const add = (a, b) => a + b;
```

---

## 4. 注释规范

### 4.1 文件头注释
```javascript
/**
 * @file 文件名
 * @description 文件功能描述
 * @author 作者/AI
 * @created 创建日期
 */
```

### 4.2 类注释
```javascript
/**
 * 类描述
 * @class
 */
class Snake {
  // ...
}
```

### 4.3 函数注释
```javascript
/**
 * 函数描述
 * @param {类型} 参数名 - 参数描述
 * @returns {类型} 返回值描述
 * @throws {类型} 可能抛出的异常
 * @example
 * 使用示例代码
 */
function calculateScore(basePoints, multiplier) {
  // ...
}
```

### 4.4 行内注释
- 解释**为什么**而不是**是什么**
- 好的注释：`// 使用二分查找提高查询效率`
- 差的注释：`// 设置x为10`

---

## 5. JavaScript/ES6+ 规范

### 5.1 严格模式
- 每个JS文件顶部必须添加 `'use strict';`

### 5.2 变量声明
| 关键字 | 使用场景 |
|--------|----------|
| `const` | 优先使用，值不会重新赋值时 |
| `let` | 仅在需要重新赋值时使用 |
| `var` | **禁止使用** |

### 5.3 函数风格
```javascript
// 箭头函数 - 适合简单回调
const add = (a, b) => a + b;
const square = x => x * x;

// 普通函数 - 适合复杂逻辑
function initializeGame() {
  // 多行代码逻辑
}

// 类方法
class Game {
  start() {
    // 方法实现
  }
}
```

### 5.4 模块导出导入
```javascript
// 导出 - 命名导出
export class Snake { }
export function updateScore() { }
export const GRID_SIZE = 20;

// 导出 - 默认导出
export default class Game { }

// 导入
import { Snake, updateScore, GRID_SIZE } from './classes/Snake.js';
import Game from './classes/Game.js';
```

---

## 6. HTML/CSS 规范

### 6.1 HTML规范
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>贪吃蛇游戏</title>
  <link rel="stylesheet" href="css/main.css">
</head>
<body>
  <!-- 自闭合标签不加斜杠 -->
  <img src="image.png" alt="描述">
  <input type="text" name="username">
  <br>

  <!-- 布尔属性不加值 -->
  <input type="checkbox" checked disabled>
</body>
</html>
```

### 6.2 CSS - BEM命名法
```css
/* Block */
.game-board { }

/* Element */
.game-board__canvas { }
.game-board__score { }
.game-board__controls { }

/* Modifier */
.game-board--paused { }
.game-board--fullscreen { }
.snake--fast { }
.snake--invincible { }
```

### 6.3 CSS属性排序
```css
.example {
  /* 定位 */
  position: absolute;
  top: 0;
  left: 0;
  z-index: 10;

  /* 盒模型 */
  display: flex;
  width: 100%;
  height: 100%;
  padding: 20px;
  margin: 0 auto;
  box-sizing: border-box;

  /* 视觉 */
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 8px;

  /* 文字 */
  font-size: 14px;
  color: #333;
  text-align: center;

  /* 其他 */
  transition: all 0.3s ease;
}
```

### 6.4 响应式断点
```css
/* 移动优先 */
.container {
  width: 100%;
  padding: 10px;
}

/* Small: 576px+ */
@media (min-width: 576px) {
  .container { padding: 20px; }
}

/* Medium: 768px+ */
@media (min-width: 768px) {
  .container { max-width: 720px; margin: 0 auto; }
}

/* Large: 992px+ */
@media (min-width: 992px) {
  .container { max-width: 960px; }
}

/* Extra Large: 1200px+ */
@media (min-width: 1200px) {
  .container { max-width: 1140px; }
}
```

---

## 7. 游戏开发特定规范

### 7.1 游戏循环
```javascript
class Game {
  constructor() {
    this.lastTime = 0;
    this.accumulator = 0;
    this.timeStep = 1000 / 60; // 60 FPS
  }

  gameLoop(currentTime) {
    requestAnimationFrame((time) => this.gameLoop(time));

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;
    this.accumulator += deltaTime;

    while (this.accumulator >= this.timeStep) {
      this.update(this.timeStep);
      this.accumulator -= this.timeStep;
    }

    this.render();
  }
}
```

### 7.2 状态管理
```javascript
const GAME_STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER'
};

class Game {
  constructor() {
    this.state = GAME_STATES.MENU;
  }

  setState(newState) {
    if (!GAME_STATES[newState]) {
      throw new Error(`Invalid state: ${newState}`);
    }
    this.state = newState;
  }
}
```

### 7.3 输入处理
```javascript
class InputHandler {
  constructor() {
    this.keys = {};
    this.setupListeners();
  }

  setupListeners() {
    document.addEventListener('keydown', (e) => {
      // 防止方向键滚动页面
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      this.keys[e.key] = true;
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });
  }

  isPressed(key) {
    return !!this.keys[key];
  }
}
```

---

## 8. 错误处理和调试规范

### 8.1 错误处理
```javascript
// 必须try-catch的场景
try {
  const data = JSON.parse(localStorage.getItem('leaderboard'));
} catch (error) {
  console.error('Failed to parse leaderboard:', error);
  // 使用默认值
  const data = [];
}
```

### 8.2 输入验证
```javascript
function validatePlayerId(id) {
  if (!id || typeof id !== 'string') {
    return { valid: false, error: 'ID不能为空' };
  }
  if (id.length < 3 || id.length > 20) {
    return { valid: false, error: 'ID长度必须在3-20个字符之间' };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(id)) {
    return { valid: false, error: 'ID只能包含字母、数字和下划线' };
  }
  return { valid: true };
}
```

### 8.3 调试规范
```javascript
// 使用DEBUG标志控制调试代码
const DEBUG = false;

function log(...args) {
  if (DEBUG) {
    console.log('[SnakeGame]', ...args);
  }
}

// 发布前移除所有console.log
// 保留console.error用于错误报告
```

---

## 9. 性能优化规范

### 9.1 DOM操作
```javascript
// 批量DOM操作
const fragment = document.createDocumentFragment();
items.forEach(item => {
  const element = document.createElement('div');
  element.textContent = item.name;
  fragment.appendChild(element);
});
container.appendChild(fragment);
```

### 9.2 Canvas优化
```javascript
// 只重绘变化区域（脏矩形）
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dirtyRects = [];
  }

  markDirty(rect) {
    this.dirtyRects.push(rect);
  }

  render() {
    this.dirtyRects.forEach(rect => {
      this.ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
      // 重绘该区域
    });
    this.dirtyRects = [];
  }
}
```

### 9.3 存储优化
```javascript
// localStorage批量读写 + 防抖
class StorageManager {
  constructor() {
    this.pendingWrites = new Map();
    this.writeTimeout = null;
  }

  set(key, value) {
    this.pendingWrites.set(key, JSON.stringify(value));
    this.scheduleWrite();
  }

  scheduleWrite() {
    if (this.writeTimeout) return;
    this.writeTimeout = setTimeout(() => {
      this.pendingWrites.forEach((value, key) => {
        localStorage.setItem(key, value);
      });
      this.pendingWrites.clear();
      this.writeTimeout = null;
    }, 100); // 100ms防抖
  }
}
```

---

## 10. 安全检查清单

- [ ] 用户输入经过验证和转义
- [ ] 不直接eval用户输入
- [ ] localStorage数据有版本控制
- [ ] 防止XSS攻击（不插入未过滤的HTML）
- [ ] 游戏状态不可被客户端轻易篡改

---

## 11. 代码审查清单

- [ ] 代码符合命名规范
- [ ] 所有函数有JSDoc注释
- [ ] 没有console.log调试代码
- [ ] 没有未使用的变量/导入
- [ ] 错误处理完整
- [ ] 性能优化到位
- [ ] 在多个浏览器测试通过
- [ ] 响应式设计正常工作

---

## 12. 规范优先级

当规范发生冲突时，按以下优先级执行：

**安全性 > 性能 > 可读性 > 简洁性**

---

*本文档用于指导贪吃蛇游戏项目的代码生成，所有实现代码必须遵循本规范。*
