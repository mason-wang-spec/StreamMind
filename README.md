# StreamMind 视觉整理助手

一个界面精美的截图整理应用，前端支持拖拽/预览截图，后端调用具备视觉能力的大模型（默认 `gpt-4o-mini`）生成结构化分析结果。

## 功能亮点

- 🎨 玻璃拟态风格界面，支持拖拽上传、预览和示例截图。
- 🧠 可配置提示词，引导模型输出所需的摘要、待办、疑问等内容。
- ⚡️ FastAPI 后端，封装了 OpenAI Responses API 调用流程，可自定义模型名称。
- 🔁 提供健康检查接口，方便部署与监控。

## 快速开始

### 1. 安装依赖

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. 配置环境变量

```bash
export OPENAI_API_KEY="你的OpenAI密钥"
# 可选：自定义模型
export STREAMMIND_MODEL="gpt-4o-mini"
```

### 3. 启动后端服务

```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

后端提供以下端点：

- `POST /analyze`：接收图片与可选提示词，返回模型分析结果。
- `GET /health`：健康检查。

### 4. 使用前端

前端为纯静态资源，可直接打开 `frontend/index.html`，或使用任意静态服务器（例如 `python -m http.server 8080`）提供访问。默认将请求发送到 `http://localhost:8000`，如需部署到其他地址可在 `index.html` 前面加上：

```html
<script>
  window.BACKEND_URL = "https://your-domain.com";
</script>
```

## 目录结构

```
StreamMind/
├── backend/
│   └── main.py          # FastAPI 应用与大模型调用逻辑
├── frontend/
│   ├── index.html       # 主界面
│   ├── styles.css       # 样式表
│   └── app.js           # 交互逻辑
├── requirements.txt     # Python 依赖
└── README.md            # 项目说明
```

## 版本发布（Windows & macOS 打包）

项目已包含 GitHub Actions 工作流 `.github/workflows/release.yml`，可以在两种场景下打包前后端资源：

1. **手动触发**：在仓库的 *Actions → Package releases* 页面点击 “Run workflow”，选择目标分支即可生成 Windows 与 macOS 的 ZIP 包，并作为工作流产物下载。
2. **发布 Release**：在 GitHub 上创建并发布 Release，工作流会自动运行，在 Release 页面附加 `StreamMind-windows.zip` 与 `StreamMind-macos.zip` 两个产物，方便直接分发。

打包过程中会自动执行 `python -m compileall backend`，确保后端源码可在目标平台加载。压缩包内包含 `backend/`、`frontend/`、`README.md` 与 `requirements.txt`，下载后即可在对应系统上按照“快速开始”章节进行部署。

## 后续拓展建议

- 增加历史记录与分析结果保存功能。
- 支持导出 Markdown 或一键复制关键要点。
- 加入团队协作模式，与常见知识库工具打通。

祝使用愉快！
