# LOOKOUT — 场景穿搭灵感

一个场景穿搭灵感页面原型：浏览场景、选择穿搭风格，并查看对应风格的灵感图鉴。

## 预览

需要安装 Node.js。然后在项目目录运行：

```sh
node server.js
```

在浏览器打开 `http://localhost:3000/`。

## 图片生成

页面包含一个服务端图片生成接口。真实生成需要配置 OpenAI API Key；请由家长或监护人协助管理 API 账户与可能产生的费用。不要把密钥提交到 GitHub 或发送到聊天中。`.env` 已列入 `.gitignore`，公开仓库只包含 `.env.example` 示例文件。

## 项目文件

- `index.html`：页面和交互原型
- `server.js`：静态页面服务及图片生成接口
- `package.json`：项目元信息
- `.env.example`：环境变量示例，不含真实密钥
- `.gitignore`：忽略本地密钥、依赖和生成图片
