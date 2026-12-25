# 前端 POC 演示库

面向中小商家的业务系统前端原型集合。每个项目是独立的文件夹，纯 HTML/CSS/JS，无后端、无构建工具，双击对应目录的 `index.html` 即可演示；也支持部署到 GitHub Pages / 任意静态服务器。

## 入口

- 根目录 `index.html`：演示库导航页（6 个已上线项目 + 估价工具入口）
- 访问路径：`/index.html`（导航页）→ `/项目目录/index.html`
- 估价 / 报价页：`pricing/index.html`

## 项目目录

| 目录 | 系统 | 端结构 | 状态 |
| --- | --- | --- | --- |
| `designer-workbench/` | 设计师工作台 · 一期建设 | 客户端 H5 + 设计师端 H5 + 管理端 PC | 已上线 |
| `b2b-ordering/` | 货满仓 · 经销商订货与进销存 | 客户端订货 H5 + 管理端 PC | 已上线 |
| `home-service/` | 百帮到家 · 家政 / 维修上门服务派单平台 | 用户端 H5 + 师傅端 H5 + 管理端 PC | 已上线 |
| `beauty-salon/` | 悦颜美业 · 门店预约与会员储值 | 用户端 H5 + 门店工作台 PC | 已上线 |
| `restaurant-ordering/` | 灶上鲜 · 扫码点餐与后厨系统 | 顾客点餐 H5 + 后厨 KDS + 商家后台 PC | 已上线 |
| `training-campus/` | 知芽成长中心 · 素质教育教务管理系统 | 家长端 H5 + 教师端 H5 + 教务工作台 PC | 已上线 |

> 5 个选品项目（02~06）已全部上线。

新增项目：在仓库根目录新建独立文件夹，放入自包含的静态页面（`index.html` + 资源），并在根目录 `index.html` 与上表登记；同时按 `pricing/README.md` 在 `pricing/projects/` 新增报价 JSON 并重新生成报价数据。

## 项目估价 / 对外报价（`pricing/`）

所有已上线项目的页面功能均已 JSON 化，并按模块给出评估人天与参考价格：

- `pricing/index.html`：**可视化估价页**，顶部下拉按项目选择（全部项目汇总 / 单个项目分析）；单项目下展示按端分析、按复杂度分析与模块明细，勾选模块实时算价（全选某个项目自动按整包 9 折）；点「改价」可临时调整参考单价、整包折扣、模块价与整包价并实时重算（保存在本机浏览器，可一键恢复默认价）；支持复制报价清单、打印 / 存为 PDF
- `pricing/quote-ui.js`：估价页交互与改价逻辑脚本
- `pricing/projects/*.json`：6 个项目共 81 个模块的功能、页面、人天与价格明细
- `pricing/quotes.json` / `pricing/quotes.js`：合并后的报价数据（`quotes.js` 供估价页离线加载）
- `pricing/报价总览.md`：可直接对外发送的完整报价单
- `pricing/pricing-rules.json`：计价规则（¥1,000/人天、整包 9 折、模块级别、新增模块规范）
- `pricing/quote.mjs`：估价脚本

```bash
node pricing/quote.mjs --write   # 计算并回写模块价格 / 合计，重新生成报价总览与估价页数据
node pricing/quote.mjs --check   # 校验数据一致性
```

当前参考总价：81 个模块 / 145.5 人天 / 模块合计 ¥145,500 / 整包参考价 ¥131,200。

**后续新增模块或项目的约定**：每个新模块都要落到对应 `pricing/projects/NN-*.json`（至少填写 `id / end / name / effortDays / pages / features`），执行 `node pricing/quote.mjs --write && node pricing/quote.mjs --check` 后，价格与估价页自动生效；详细流程见 `pricing/README.md`。

## 各项目文档

- `designer-workbench/README.md`：设计师工作台演示路径与文件说明
- `b2b-ordering/README.md`：货满仓订货与进销存演示路径与文件说明
- `home-service/README.md`：百帮到家上门服务派单平台演示路径与文件说明
- `beauty-salon/README.md`：悦颜美业门店预约与会员储值演示路径与文件说明
- `restaurant-ordering/README.md`：灶上鲜扫码点餐与后厨系统演示路径与文件说明
- `training-campus/README.md`：知芽成长中心教务管理系统演示路径与文件说明
- `pricing/README.md`：项目估价 / 对外报价使用说明与新增模块落地流程
- `designer-workbench/设计师工作台一期建设方案-需求文档.md`：设计师工作台需求整理
- `designer-workbench/系统介绍文案.md`：设计师工作台介绍与卖点文案
- `docs/2026-12-25-5个前端POC选品分析.md`：5 个 POC 选品分析与推荐排期
- `docs/2026-12-25-20个新增POC候选项目脑暴与后续工作梳理.md`：20 个新增候选项目（编号 07–26）、分批建议与后续工作梳理

## 统一约定

- **纯前端 POC**：只有页面、交互与本地数据联动，不含服务端接口、真实支付/物流/上传与账号体系；刷新或「重置」恢复初始数据。
- **两端齐全**：每个系统都包含前台业务端 + 后台管理端（部分含第三端），并带方案总览页。
- **演示体验**：默认主题按项目定位设定，均支持浅色/深色切换（本地记忆）；右上角「截图」导出当前页面 PNG（2x，支持复制/下载）。
- **数据真实感**：使用企业/门店/商品业务数据，不出现个人真实信息，页面文案不使用“演示/占位/POC”等字样。
- **数据入口**：各项目数据集中在各自 `data.js`（或 `data.js` + 视图内计算），改数据即可换行业换故事。
- **直达参数**：`index.html?end=...&view=...&menu=...&id=...`，便于演示或截图指定页面。

## 技术说明

- 无框架、无构建步骤；截图功能依赖本地 `vendor/html-to-image.js`（MIT），离线可用。
- 建议使用 Chrome / Edge 桌面浏览器演示；手机宽度下页面自适应。
