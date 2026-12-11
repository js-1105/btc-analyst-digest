#!/usr/bin/env python3
"""由同一份頁首／導覽產生各分頁 HTML（改版面時改這裡再跑一次）。
資料（data/）由排程的 build_site.py 每日更新，各頁共用 style.css 與 app.js。"""
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES=[
 ("index.html","現價",'''<section id="price"><h2 class="sec">現價與參考價</h2>
  <div id="prices" class="prices"><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>
  <div id="pnote" class="note"></div><div id="news"></div></section>'''),
 ("videos.html","影片",'''<section id="videos"><h2 class="sec">五支最新影片 <small id="vsub"></small></h2><p class="lead">每人只列最新一支，依上架時間排序。</p><div id="vgrid" class="vgrid"></div><div id="vnotes"></div></section>'''),
 ("compare.html","比照表",'''<section id="compare"><h2 class="sec">比照表</h2><p class="lead">點分析師名字可以只看那一欄。表格可左右滑動。</p><div id="focus" class="focus"></div><div id="tbl" class="tbl"></div></section>'''),
 ("checks.html","價位對帳",'''<section id="checks"><h2 class="sec">價位對帳 <small>拿 Binance 價格對照講者說過的價位</small></h2><div id="cklist" class="checks"></div></section>'''),
 ("common.html","交集與分歧",'''<section id="common"><h2 class="sec">交集與分歧</h2><div class="two"><div class="box" id="same"></div><div class="box" id="diff"></div></div></section>'''),
 ("each.html","各自摘要",'''<section id="each"><h2 class="sec">各自最新摘要</h2><div class="toolbar"><button id="toggleAll">全部展開</button></div><div id="acc" class="acc"></div></section>'''),
 ("charts.html","熊底圖",'''<section id="charts"><h2 class="sec">熊底圖 <small id="csub"></small></h2><p class="lead">資料來源 Checkonchain 與 Binance；歷史類比，不是預測。</p><div id="chartlist" class="charts"></div></section>'''),
]
for i,(fn,label,body) in enumerate(PAGES):
    on=' class="on" aria-current="page"'
    nav="".join(f'<a href="{f}"{on if f==fn else ""}>{l}</a>' for f,l,_ in PAGES)
    prev=f'<a class="prev" href="{PAGES[i-1][0]}"><small>‹ 上一頁</small>{PAGES[i-1][1]}</a>' if i>0 else ""
    nxt=f'<a class="next" href="{PAGES[i+1][0]}"><small>下一頁 ›</small>{PAGES[i+1][1]}</a>' if i<len(PAGES)-1 else ""
    html=f'''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{label}｜比特幣・五位分析師摘要與比照</title>
<link rel="stylesheet" href="style.css">
</head>
<body data-page="{label}">
<div class="wrap">
  <header class="hero slim">
    <div class="eyebrow">BITCOIN · 五位分析師</div>
    <h1>最新影片摘要與比照</h1>
    <span class="stamp"><span class="dot"></span><span id="stamp">載入中…</span></span>
  </header>
</div>
<nav class="tabs"><div class="wrap">{nav}</div></nav>
<main class="wrap">
  {body}
  <div class="pager">{prev}{nxt}</div>
</main>
<div class="wrap"><footer id="foot">摘要整理自各分析師公開的 YouTube 影片；不構成投資建議。</footer></div>
<div class="lb" id="lb"><img alt=""></div>
<script src="app.js"></script>
</body>
</html>
'''
    open(os.path.join(ROOT,fn),"w",encoding="utf-8").write(html)
    print("寫出",fn)
