<div align="center">

<a href="https://saif97o.github.io/sticker-size/"><img src="./media/cover.png" width="100%" alt="StickerSize · حاسبة توزيع الملصقات"></a>

# StickerSize

**قبل ما تقصّ أول ورقة، شوف كم ملصق يطلع منها.**

Compare layouts, plan a print run and export cut outlines at actual size.

<a href="https://saif97o.github.io/sticker-size/"><img src="./media/launch.svg" width="376" alt="افتح الحاسبة · Open calculator"></a>

[![Version 2.2.0](https://img.shields.io/badge/version-2.2.0-153F35)](./package.json)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-153F35?logo=javascript)](./src/app.js)
[![Type checking](https://img.shields.io/badge/TypeScript-checkJs-153F35?logo=typescript&logoColor=white)](./tsconfig.json)
[![Tests](https://img.shields.io/badge/tests-node%3Atest-153F35)](./tests/)
[![Build](https://img.shields.io/badge/build-esbuild-153F35?logo=esbuild)](./build.mjs)

[العربية](#arabic) · [English](#english) · [Development](#development)

<img src="./media/workspace.png" alt="المقاس والتوزيع وملخص الطباعة لورقة تحمل عشرين ملصقًا">

</div>

<a id="arabic"></a>
## من المقاس إلى مخطط القصّ

حاسبة للمطابع ومصممي الملصقات. شاهد التوزيع على الورقة، وقارن عدد الأوراق والقطع الزائدة قبل اعتماد الطلب. الحسابات محلية، وتبقى المقاسات والتفضيلات في المتصفح عند إتاحة التخزين.

1. اختر وحدة القياس وأدخل **أبعاد المساحة القابلة للطباعة** أو اختر مقاسًا جاهزًا. احسب هوامش الطابعة والنزف ضمن تجهيز المقاس.
2. أدخل عرض الملصق وارتفاعه والفاصل المطلوب للقصّ. أضف كمية الطلب لمعرفة عدد الأوراق والإنتاج الفعلي والزيادة.
3. اضغط **احسب وقارن** واختر التوزيع المناسب. يحافظ الوضع اليدوي على الاتجاه، ويجرّب التلقائي الطول والعرض ودمجهما مع حفظ الفاصل. يمكنك تبديل بُعدَي الورقة أو الملصق في الوضع التلقائي دون تغيير العدد.
4. انسخ الملخص أو نزّل النتائج بصيغة CSV. صدّر حدود القصّ بصيغة SVG أو اطبعها بالحجم الفعلي بعد مطابقة مقاس الورق وإيقاف الهوامش والرؤوس والتذييلات. قِس نسخة تجريبية أولًا.

### طلب من 250 ملصقًا

ورقة قابلة للطباعة بمقاس **185 × 220 مم** وملصق **30 × 30 مم**. يغيّر الفاصل عدد الأوراق المطلوبة حتى لو بقي المقاس ثابتًا.

| الفاصل | ملصقات في الورقة | التغطية | الأوراق | الإنتاج | الزيادة |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 15 مم | 20 | 44.2% | 13 | 260 | 10 |
| 0 مم | 42 | 92.9% | 6 | 252 | 2 |

**استغلال 100٪** يلغي الفاصل مؤقتًا ويحافظ على قياس الملصق. يعود الفاصل عند الرجوع إلى التلقائي. استخدمه فقط إذا كانت طريقة القصّ تسمح بتلامس الحواف. التغطية الفعلية تعتمد على المقاسات وتظهر في الملخص.

<p align="center">
<img src="./media/compare.png" width="310" alt="مقارنة طرق التوزيع لطلب من 250 ملصقًا">
</p>

<details>
<summary>واجهة الهاتف كاملة · Full mobile workspace</summary>
<p align="center"><img src="./media/mobile.png" width="360" alt="Arabic mobile workspace with live preview, controls and print summary"></p>
</details>

<a id="english"></a>
## Plan a sheet

Enter the printable area, sticker dimensions and cut gap in mm, cm or inches. Add the order quantity to see full sheets, yield and surplus. **Calculate & compare** lets you review all three options and apply one directly to the preview.

- **Manual** keeps your orientation. **Auto** considers both directions and mixed arrangements at the specified gap.
- **100% fit** temporarily removes the gap. Use it only if adjacent edges can share a cut. The sticker dimensions stay fixed and the summary shows actual coverage.
- Zoom in, hide the artwork or toggle the cutting mat grid. Orange stickers follow the entered orientation. Green ones turn 90°. The summary also lists the counts in each direction.
- Copy the results, download CSV or export the outlines as SVG. For printing, match the sheet size, select actual size, disable margins and headers, then measure a test print.
- Switch languages and themes without losing the job. Settings stay in the browser when local storage is available.

<img src="./media/dark.png" alt="Three 60 × 40 mm stickers and two rotated ones fill a 100 × 120 mm sheet with no gap">

### How the calculation works

The sheet above holds three 60 × 40 mm stickers alongside two rotated ones. Together they cover all 100 × 120 mm. For an order of 250, that is 50 sheets with no surplus.

Each uniform block uses `floor((sheet + gap) / (sticker + gap))`. The remaining space is split evenly across opposite edges. Usage counts sticker area only. The optimizer searches horizontal and vertical bands, with extra recursive splits and interlocking patterns on smaller grids. Large grids use a bounded search. The best layout found is shown. A global optimum and 100% coverage are not guaranteed. Allow for printer margins and bleed when entering dimensions.

Dimensions range from 0.01 to 10,000 mm. Gaps can also be zero. Quantities are whole numbers up to one billion. Above 260 rows or columns, the preview shows the occupied region. Printing and SVG export are limited to 10,000 outlines per sheet to keep the browser responsive. Calculations and CSV remain available.

## Development

Use Node.js 24 and npm. Serve the checked-in static files directly or rebuild from source.

```sh
npm ci
npm run verify
python3 -m http.server 8080
```

Open [localhost:8080](http://localhost:8080/). The verification script runs ESLint, TypeScript in strict checkJs mode, Node tests and the esbuild production build. Commit generated assets alongside their sources.

| File | Responsibility |
| --- | --- |
| [layout.js](./src/layout.js) | Numeric input, unit conversion and grid geometry |
| [packing.js](./src/packing.js) | Orientation, mixed grids, split search and compact block placement |
| [graphics.js](./src/graphics.js) | Vector preview and physical cut paths |
| [app.js](./src/app.js) | Controls, persistence, printing and downloads |
| [words.js](./src/words.js) | Arabic and English strings |
| [build.mjs](./build.mjs) | Local fonts, markup, legacy paths and minified assets |

GitHub Pages deployment uses the root of `main` with `.nojekyll`. The launch button targets the project Pages URL and requires Pages to be enabled. No API keys, server or runtime packages are required.

## Credits

**Designed & Developed by Saif S. Seead**  
GitHub · @saifiv &nbsp; · &nbsp; © 2026 &nbsp; · &nbsp; [Project repository](https://github.com/Saif97o/sticker-size)

[Manrope](./media/manrope-LICENSE.txt) and [IBM Plex Sans Arabic](./media/plex-LICENSE.txt) are bundled under their respective SIL Open Font Licenses. These font licenses cover the fonts only.
