# Changelog

## 2.0.4

- **Embedding one section of a note** ([#62](https://github.com/Phdhebde/Obisidian-pdf-export/issues/62)): `![[note#Heading]]` includes that heading and what is under it, subheadings included, instead of the whole note. `![[note#Parent#Heading]]` works too, and a heading that does not exist is flagged in the report. In a restricted version, a section embedded from under a restricted heading is left out, as it is when the whole note is embedded.
- **PDF: long words in code blocks wrap** instead of running past the margin ([#63](https://github.com/Phdhebde/Obisidian-pdf-export/issues/63)), in lists, callouts and columns too. No character is added or lost.
- **PDF: a table's header row is no longer left alone at the bottom of a page** ([#64](https://github.com/Phdhebde/Obisidian-pdf-export/issues/64)): it stays with the first row.

## 2.0.3

- **Callout titles meet WCAG AA contrast**, in the PDF and in Word ([#41](https://github.com/Phdhebde/Obisidian-pdf-export/issues/41)). Each type keeps its accent for the bar and the icon. Its title now uses a darker shade of the same hue, at least 4.5:1 on the tint, so Word's Accessibility Checker and PDF/UA audits no longer flag it. A callout of an unknown type takes the template's brand colour, darkened only as much as it needs to be readable.
- **Accessible callout colors** (template setting, off by default): titles reach WCAG AAA (7:1), and the bar and the icon take the title's colour, for organisations bound by stricter accessibility rules such as RGAA.
- **Callout colors per type** in the template settings, as for the TLP colours: one colour per family (note, info, tip, success, warning, danger, example, quote), aliases included. The tint and a readable title colour are worked out from it, and a reset button brings back Obsidian's.

## 2.0.2

- **Word template: version history, contacts and recipients** ([#31](https://github.com/Phdhebde/Obisidian-pdf-export/issues/31)). `{{versions}}`, `{{contacts}}` and `{{recipients}}`, each alone in its paragraph, become tables of every entry of the note's lists, with the template's column labels and the Word style set for tables; the header row repeats on each page. An empty list removes the paragraph. `{{version}}`, `{{date}}` and `{{status}}` still give the last version.
- **Word template: "Page break before" on the `{{content}}` paragraph is kept** ([#32](https://github.com/Phdhebde/Obisidian-pdf-export/issues/32)): the report starts on a new page, as the documentation recommends. The same goes for `{{toc}}` and the new table markers. The bundled `consulting-report.dotx` was affected: its report now starts after the table of contents page.
- Tests: reference outputs of every sample PDF and Word document, compared on each build, so that any change in the rendering shows in the tests and in the pull request.

## 2.0.1

- **Mermaid diagrams print correctly again with Obsidian 1.15**, which draws them with Pele instead of Mermaid.js ([#14](https://github.com/Phdhebde/Obisidian-pdf-export/issues/14)): shapes have their border, arrows and lines are back, multi-line and formatted labels are centred, and the diagram keeps light paper colours whatever Obsidian's theme — dark included. Labels are measured in the font the PDF prints them in.

## 2.0.0

- **PDF Report Exporter is now Report Exporter**: one note, a PDF or a Word document, a full or a client version. The plugin id, your templates, profiles and settings, and the commands do not change; the update needs nothing from you.
- **The Word export leaves beta.** Its commands and settings drop the "(beta)" label. Every build checks the sample documents with Microsoft's Open XML validator and opens them in LibreOffice.
- Word: a generated document's tables have white header text and tight rows, as in the PDF — the body style's colour and spacing used to win over the table's.
- Word: the table of contents written into the document shows a tag in a heading (`<words>`) as the heading does, before Word or LibreOffice updates it.
- New logo with the new name; the documentation is rewritten around PDF, Word and confidential versions.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): reporting a bug, sharing a Word template, translating, contributing code.

## 1.3.0

- **Footnotes**, as Obsidian writes them: `text[^1]` with `[^1]: note` anywhere in the note, and inline `text^[note]`. In Word they are real footnotes, at the foot of the page that cites them. In the PDF, a superscript number links to the note, and the notes are gathered under *Notes* at the end of the report (its title is one of the template's labels). A note cited twice keeps its number.
- The confidentiality filter drops a footnote cited only from a removed passage, even when its definition sits at the end of the note.
- **Word captions.** "Figure 3: …", "Table 2: …" get their number as a sequence field, as Word's *Insert Caption* does, so *Insert Table of Figures* lists them and Word renumbers them when a figure is added.
- **Columns side by side in Word**: the three Obsidian Columns syntaxes, as a borderless table sized by `flexGrow`, with the column's border, padding and alignment; a row of columns stays on one page.
- **Three example Word templates** in `templates/word` (CC0), written in Word: a consulting report with headings numbered by Word, a memo with its markers in a table and a custom body style, a landscape brief with a footnote of its own. The tests fill each of them, and every build checks the results with the Open XML validator and opens them in LibreOffice.
- New Word style roles for footnotes and footnote numbers in the settings.
- Word: an item that is not a task keeps its bullet in a task list.
- PDF and Word: "Fig. 2" is recognised as a caption.
- Documentation: tips for writing a Word template, the example templates, LibreOffice and Google Docs.

## 1.2.1

- **Word export documentation**, in English and French: exporting, writing markers in your own Word template, style mapping, what is rendered, and why Word asks to update the fields on opening.
- Every build now checks sample Word exports with Microsoft's Open XML validator, so a document Word would offer to repair cannot be released.
- *Obsidian PDF export plugins compared*: a page on the site that compares the built-in export, PDF Report Exporter and the other export plugins.

## 1.2.0 (beta)

- **Word export (beta).** New commands *Export as Word document (beta)* and *Export as Word document with a profile… (beta)*, and an entry in the file menu. The same note, with the same confidentiality filter, becomes a `.docx`.
- **Laid out like the PDF.** Without a Word template, the document has the same cover, header and footer bands, references page, TLP reminder and table of contents as the PDF, in the template's colours — or with its own cover and letterhead artwork, and the note's logo.
- **Your own Word template.** In a template's settings, pick a `.dotx` or `.docx` from the vault: its cover, headers, footers and styles are kept. Write `{{title}}`, `{{subtitle}}`, `{{client}}`, `{{author}}`, `{{version}}`, `{{date}}`, `{{status}}` or `{{tlp}}` where the note's values go, `{{toc}}` where the table of contents goes, and `{{content}}` alone in the paragraph where the report goes. Markers split across runs by Word are found.
- Styles are looked up by their internal name (`heading 1`, `caption`…), so a template saved by Word in any language works. A table in the settings maps each element of the note to another style of the template.
- **A real Word table of contents**, linked to the headings and filled in already; Word adds the page numbers when it updates the document's fields on opening (it asks first).
- **Callouts as in Obsidian**: a tinted box with a bar of their colour, their icon and a coloured title. **Mermaid diagrams** as vector drawings, with a picture for older versions of Word.
- Also rendered: numbered headings, bold, italic, strikethrough, inline code, links, bulleted, numbered and task lists, tables with a repeated header row, images, code blocks, page breaks and the labels of restricted passages. Side-by-side columns follow one another for now.
- The leak tests now check the Word file too.
- PDF: a `<br>` in a table cell or a paragraph breaks the line, as in Obsidian ([#9](https://github.com/Phdhebde/Obisidian-pdf-export/issues/9)).

## 1.1.1

- Code blocks are always left-aligned, even when the template justifies body text. Justified code stretched the spaces, so a command copied out of the PDF no longer worked.

## 1.1.0

- **Confidential passages.** Mark a whole note (`audience: internal`), a section (`## Title %%internal%%`), a block (`> [!internal]`) or a phrase (`<span data-audience="internal">`), then export a version per audience. Marked passages a profile leaves out are removed before rendering, embedded notes included.
- Export profiles in the settings: levels kept, file name suffix, optional "[passage removed]" mark, TLP marking. A *Client* profile is created on first run; a note can pick one with `profile:`.
- New commands: *Export as PDF report with a profile…* and *Export all versions as PDF reports*.
- TLP marks: `## Title %%tlp:red%%`, `<span data-tlp="red">`, or `tlp:` on an embedded note — removed from any version marked less strictly.
- In versions that keep them, restricted passages are labelled (amber label, dashed closing rule) and marked phrases highlighted. In Obsidian, `[!internal]` callouts show in orange with a lock and marked phrases with a dotted underline.
- Optional export log note: one line per restricted export, with what was removed (counts only).
- `example-confidential.md`, a note that uses every marking.
- Unknown levels and unclosed marked phrases stop the export instead of letting text through.
- Obsidian comments (`%%…%%`) are no longer printed in exports.

## 1.0.2

- Release workflow attests build provenance for `main.js`, `manifest.json` and `styles.css`.
- Ships the Obsidian 1.13+ settings improvements that were prepared for 1.0.1 (declarative settings, `setDestructive()`, slider tooltip).

## 1.0.1

- Settings are declared to Obsidian 1.13+, so they show up in the settings search; older versions keep the same tab.
- Destructive buttons use `setDestructive()` on Obsidian 1.13+.
- The text size slider no longer calls the deprecated `setDynamicTooltip()`; before 1.13 its value is shown in the description.

## 1.0.0

First public release.

- Export a note, a selection or a whole folder as a PDF report: cover page, header and footer bands, references page (document status, contacts, recipients), clickable table of contents, body.
- In-app preview, reusing a single file and tab.
- Templates: sections and their order, per-level heading numbering, table of contents and page breaks, colors, fonts and text size, cover layout, page number format, fixed labels, built-in vector decoration or your own full-page artwork. Templates can be duplicated, and shared as self-contained JSON files.
- Markdown: Obsidian callouts with their Lucide icons, Mermaid diagrams as vectors, Obsidian Columns layouts, task lists, images (PNG/JPEG embedded, other formats converted), embedded notes, captions, manual page breaks, wide tables fitted to the page.
- Optional Traffic Light Protocol marking and reminder page.
- English and French interface; frontmatter keys accepted in both languages.
- Fonts (Liberation Sans, Liberation Mono, Archivo Black) embedded: no network access, nothing to install beside the plugin.
