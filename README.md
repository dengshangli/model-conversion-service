# 模型 API 转换服务

将 API 路径末尾的 `/responses` 转换为 `/chat/completions`，请求参数与响应结果均透传。

上游固定为 **NVIDIA NIM**：`https://integrate.api.nvidia.com`

## 快速开始

```bash
npm install
npm run dev
```

服务默认运行在 `http://localhost:3000`，无需配置环境变量。

## API 用法

任意以 `/responses` 结尾的路径会被转发到对应的 `/chat/completions`：

| 本地请求 | 转发到上游 |
|----------|------------|
| `POST /v1/responses` | `POST https://integrate.api.nvidia.com/v1/chat/completions` |
| `POST /api/v1/responses` | `POST https://integrate.api.nvidia.com/v1/chat/completions` |

- 请求方法、请求头、Query 参数、请求体均原样透传
- 上游响应状态码、响应头、响应体均原样返回

## 示例

```bash
curl -X POST http://localhost:3000/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer nvapi-你的真实key" \
  -d '{
    "model": "meta/llama-3.1-8b-instruct",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 64
  }'
```

## 常见问题

### 返回 `404 page not found`

代理已生效，该错误来自 **NVIDIA 上游**，常见原因是**模型名不正确**：

| 错误写法 | 正确写法 |
|----------|----------|
| `deepseek-v4-flash` | `deepseek-ai/deepseek-v4-flash` |
| `gpt-4o` | `meta/llama-3.1-8b-instruct` 等 |

NVIDIA 模型名格式为 `厂商/模型名`，可用以下命令查看完整列表：

```bash
curl https://integrate.api.nvidia.com/v1/models
```

### 返回 `401` / `403`

`Authorization` 请求头会原样转发，请确认 API Key 有效且有权限访问所选模型。

## 部署到 Vercel

将项目关联 GitHub 后导入 [Vercel](https://vercel.com/new) 即可，**无需配置环境变量**。

部署后调用：

```bash
curl -X POST https://your-project.vercel.app/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer nvapi-你的真实key" \
  -d '{
    "model": "meta/llama-3.1-8b-instruct",
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 64
  }'
```

**注意：** Hobby 套餐函数最长 10 秒，长耗时 LLM 请求可能超时；Pro 套餐最长 300 秒。
