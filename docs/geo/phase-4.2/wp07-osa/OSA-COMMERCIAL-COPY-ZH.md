# OSA 商业文案 — 中文

**路由：** `/osa-smart-ring-technology`  
**受众：** B2B 睡眠健康 / 医疗器械 / 可穿戴 OEM 买家  
**状态：** 已在工作分支实现 — **未生产部署**  
**线上渲染源码：** `apps/web/app/osa-smart-ring-technology/page.tsx`

## Meta
- **Title：** 智能戒指 OSA 监测技术与 OEM/ODM | LONGVON 龙汾科技
- **Meta description：** LONGVON 面向睡眠呼吸与 OSA 相关监测提供智能戒指技术、合作伙伴 SDK/云端 API 与 OEM/ODM 制造能力。Ring1C 非医疗器械；指标仅供健康参考，不构成诊断。
- **Canonical：** `https://www.longvon.com/osa-smart-ring-technology`

## H1
智能戒指 OSA 监测技术与 OEM/ODM 方案

## Lead
主体与品牌关系声明（`ENTITY_STATEMENT_ZH` / `BRAND_RELATION_ZH`）。本页面向评估睡眠呼吸 / OSA 相关监测技术的 B2B 客户，不是消费广告页。

## H2 — 企业客户定位
LONGVON 定位为**医疗向智能戒指技术与制造合作伙伴**，覆盖睡眠呼吸与 OSA 相关监测：传感 → 指标 → 合作伙伴 SDK/云端 API → OEM/ODM 交付。「医疗向」描述工程/质量取向，**不**等于未获证据支持的成品医疗器械注册声明。

纳入 `METRICS_STATEMENT`。OSA 相关输出仅供健康参考 / 研究场景，不构成诊断。

## 监管与临床边界说明（D-01 — 醒目 aside，非页脚小字）
完整文案见 `apps/web/app/osa-smart-ring-technology/page.tsx` 与 `OSA-MEDICAL-CLAIMS-FINAL-REVIEW.md`。

## H2 — 1. 睡眠呼吸与 OSA 相关技术
- 整夜 SpO₂ 统计与血氧跌落计数（≥3% / ≥4%）
- ODI 与 ODI 评分（公开监测指标）
- AHI（监测 / 研究语境指标；不宣称等同 PSG AHI）
- OSA 初筛结果与 AI 睡眠呼吸建议（非诊断）
- 配套整夜心率、呼吸率、体动趋势

**内链：** `/smart-ring-osa` · `/smart-ring-sleep-respiratory`

## H2 — 2. 原始 PPG 与传感基础
Ring1C 参考平台以多波长 PPG、温度与六轴运动传感为基础。精确波长（nm）**未在公开仓库证据包中发布**，可在技术评估与保密约定下确认。

## H2 — 3. SDK、云端 API 与集成
- 合作伙伴 SDK（项目制）
- 合格伙伴可讨论 100Hz PPG 原始数据路径（PARTIAL；以 SOW 为准）
- 多项健康指标依赖云端算法服务——端云分工按项目定义
- 客户自有 App / 平台集成可评估
- 授权拆分：SDK · 算法授权 · 技术支持 · 云服务

**内链：** `/smart-ring-sdk-api`

## H2 — 4. 硬件、固件与制造
合格项目可讨论硬件、固件、算法、App、SDK/API 与制造交付。Ring1C 为消费级参考产品，**不是医疗器械**。Ring1（睡眠呼吸监测仪）已获广东省药品监督管理局分类界定告知书（受理号 N20246104、告知号 20241009022），拟按第 II 类医疗器械管理，分类编码 07-09-03，预期用途为睡眠呼吸暂停低通气综合征的筛查、不含自动诊断功能；第二类医疗器械注册证核发申请已获广东省药监局受理（受理号 0010600120260087，2026-01-26），目前处于注册审评流程中，尚未取得注册证，最终以监管机构批准为准。

**内链：** 技术能力 · 制造商 · 医疗健康方案

## H2 — 5. 合作模式
`COOPERATION_MODES_ZH` 四种合作模式。  
**内链：** `/smart-ring-oem-odm`

## H2 — 6. 证据与边界
- 不诊断 / 治疗 / 预防 OSA
- 不替代 PSG
- 不编造灵敏度、特异度或临床样本量
- 无证书入库不宣称 FDA/CE/NMPA 产品批准
- 中国监管进展 ≠ 海外医疗器械批准
- 不假设所有 SKU 暴露相同原始数据或算法

## H2 — 申请技术评估
**CTA：** 技术能力 → 证据 → 集成选项 → 合作模式 → 咨询 → `/partner/oem`

## FAQ（可审阅）
1. **是否提供 OSA 医疗器械诊断产品？** 否。制造商/OEM-ODM；Ring1C 参考指标为消费级健康监测参考。
2. **「医疗级 / medical-grade」如何理解？** 医疗向工程与质量实践取向；不等于成品医疗器械注册批准。
3. **公开了哪些 OSA 相关指标？** ≥3%/≥4% 血氧跌落、ODI、AHI、OSA 初筛、呼吸率等——均为非诊断口径。
4. **合作伙伴能否获取原始 PPG 并对接自有 App？** 合格伙伴可按项目讨论；无公开自助 SDK 门户。
