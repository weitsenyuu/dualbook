---
version: alpha
name: DualBook
description: 給面試官操作的雙市場交易案例
colors:
  bg: "#080f20"
  surface: "#112541"
  ink: "#f4f8ff"
  ink-2: "#b2c3da"
  primary: "#6af4dc"
  on-primary: "#080f20"
  bad: "#ff9eab"
typography:
  body: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 1rem, fontWeight: 400, lineHeight: 1.7 }
  small: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 0.875rem, fontWeight: 400, lineHeight: 1.6 }
  title: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 1.25rem, fontWeight: 600, lineHeight: 1.4 }
  h1: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 2rem, fontWeight: 700, lineHeight: 1.3 }
rounded: { s: 4px, m: 8px, l: 12px }
---
# 雙盤展示設計

首頁先讓讀者比較整零股，再進入成交模擬。手機採單欄，兩盤共享中央價差列。以 Apple 手機操作尺度為主，價位整列可點，觸控高度至少 44px。採系統字及等寬數字。

深藍底以兩組行情交會的線條襯托半透明盤面。毛玻璃只用於面板，數字下方深色穩定。紅色買、綠色賣，選取另加外框。回饋只改背景與焦點，不讓數字移動。

核准的整期實績獨立呈現。合成行情、模擬回報、費率假設與示意損益分別標示。交易事件由讀者觸發，可隨時重設。
