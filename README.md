<div align="center">

<img src="./media/mark.svg" width="80" alt="Sticker Size">

# Sticker Size

**حاسبة توزيع الملصقات على ورق الطباعة**

Find a high-yield sticker layout, estimate paper quantities, and export actual-size cut outlines.

<a href="https://saif97o.github.io/sticker-size/"><img src="./media/launch.svg" width="376" alt="افتح الحاسبة · Open calculator on GitHub Pages"></a>

[![Version 2.1.0](https://img.shields.io/badge/version-2.1.0-6841e8)](./package.json)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-25253c?logo=javascript)](./src/app.js)
[![Type checking](https://img.shields.io/badge/TypeScript-checkJs-305ea9?logo=typescript&logoColor=white)](./tsconfig.json)
[![Tests](https://img.shields.io/badge/tests-node%3Atest-217653)](./tests/layout.test.mjs)

[العربية](#arabic) · [English](#english) · [Development](#development)

<img src="./media/workspace.png" alt="الواجهة العربية للحاسبة ومعاينة توزيع 20 ملصقًا">

</div>

<a id="arabic"></a>
## دليل الاستخدام

حاسبة للمطابع والمصممين تعرض عدد الملصقات في كل ورقة، والهوامش بعد التوسيط، ونسبة الورق التي تشغلها الملصقات. تعمل الحسابات محليًا في المتصفح، وتُحفظ آخر مقاسات صالحة واللغة والمظهر على الجهاز عند إتاحة التخزين.

1. حدّد وحدة القياس واختر مقاسًا جاهزًا أو أدخل **المساحة القابلة للطباعة** بالعرض ثم الارتفاع.
2. أدخل أبعاد الملصق والمسافة بين القطع. يبدّل زر السهمين العرض والارتفاع. في الوضع التلقائي يبقى العدد نفسه بعد التبديل.
3. أدخل الكمية المطلوبة لمعرفة عدد الأوراق والكمية الفعلية والزيادة. تتحدّث المعاينة تلقائيًا.
4. انسخ النتائج أو نزّلها بصيغة CSV. لتجهيز القص، صدّر ملف SVG أو اطبع الحدود بحجم 100% بعد مطابقة مقاس الورق وإيقاف الهوامش والرؤوس والتذييلات. قِس نسخة تجريبية أولًا.

### اختيار طريقة التوزيع

- **تلقائي** هو الوضع الافتراضي. يقارن اتجاهَي الملصق ويجرّب الجمع بينهما مع الحفاظ على الفاصل الذي أدخلته.
- **استغلال 100٪** يوقف الفواصل مؤقتًا ويبحث عن توزيع كثيف دون تغيير مقاس الملصق. يعود الفاصل السابق عند مغادرة هذا الوضع. اختر التلقائي إذا كانت آلة القص تحتاج إلى فراغ.
- **يدوي** يلتزم بالاتجاه الذي اخترته.

يعرض اللون البنفسجي القطع بالاتجاه المُدخل والأخضر القطع المدوّرة. على ورقة 100 × 120 مم، تتّسع ثلاثة ملصقات 60 × 40 مم واثنان باتجاه معاكس بلا فواصل، فتصل التغطية إلى 100٪. تعتمد النسبة الفعلية على الأبعاد.

### مثال من المطبعة

| البند | القيمة |
| ---: | ---: |
| الورقة | <bdi dir="ltr">185 × 220 mm</bdi> |
| الملصق | <bdi dir="ltr">30 × 30 mm</bdi> |
| المسافة بين القطع | 15 مم |
| الأعمدة × الصفوف | <bdi dir="ltr">4 × 5 = 20</bdi> |
| الهامش يمينًا ويسارًا | 10 مم لكل جانب |
| الهامش أعلى وأسفل | 5 مم لكل جانب |
| طلب 250 قطعة | 13 ورقة، 260 قطعة، 10 إضافية |

<a id="english"></a>
## English

Choose a paper preset or enter the printable width and height in mm, cm or inches. Set the sticker dimensions and the gap **between** stickers. Auto compares both orientations and mixed layouts with the chosen gap. **100% fit** temporarily removes the gap while keeping the sticker size fixed. Switch back to restore it. Manual follows the entered orientation. Enter the order quantity to calculate full sheets, yield and surplus.

- Switch between Arabic and English, light and dark modes. Settings stay in the current browser when local storage is available.
- Inspect the sheet at different zoom levels. Hide the illustrated motif to see the grid alone.
- Copy the summary or export a UTF-8 CSV. Download the SVG for physical cut outlines. The sample artwork is preview-only.
- To print or save a PDF, choose matching paper, actual size (100%), zero margins and no headers or footers. Measure a test print before production.

<div align="center">
<a href="./media/dark.png"><img src="./media/dark.png" alt="English desktop layout in dark mode" width="69%"></a>
<a href="./media/mobile.png"><img src="./media/mobile.png" alt="Arabic phone layout" width="18%"></a>
</div>

### Calculation and limits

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

**Designed & Developed by Saif S. Seead.** © 2026

[Manrope](./media/manrope-LICENSE.txt) and [Vazirmatn](./media/vazirmatn-LICENSE.txt) are bundled under their respective SIL Open Font Licenses. These font licenses cover the fonts only.
