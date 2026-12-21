export function download(name, data, type = 'application/json') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
// Minimal uncompressed ZIP for one OOXML sheet. All user strings are inline text, never formulas.
function archive(files) {
  const chunks = [],
    centers = []
  let offset = 0
  const make = (...values) => {
    const b = new Uint8Array(values.reduce((s, x) => s + (Array.isArray(x) ? 4 : 2), 0))
    const d = new DataView(b.buffer)
    let i = 0
    for (const x of values) {
      if (Array.isArray(x)) {
        d.setUint32(i, x[0], true)
        i += 4
      } else {
        d.setUint16(i, x, true)
        i += 2
      }
    }
    return b
  }
  for (const [n, t] of Object.entries(files)) {
    const name = new TextEncoder().encode(n),
      data = new TextEncoder().encode(t)
    let crc = 0xffffffff
    for (const b of data) {
      crc ^= b
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    const h = [20, 0, 0, 0, 33, [~crc], [data.length], [data.length], name.length, 0]
    const local = make([0x04034b50], ...h)
    chunks.push(local, name, data)
    centers.push(make([0x02014b50], 20, ...h, 0, 0, 0, [0], [offset]), name)
    offset += local.length + name.length + data.length
  }
  const count = centers.length / 2
  const end = make([0x06054b50], 0, 0, count, count, [centers.reduce((s, c) => s + c.length, 0)], [offset], 0)
  return new Blob([...chunks, ...centers, end], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}
export function excel(rows) {
  const esc = (s) =>
    String(s ?? '')
      // eslint-disable-next-line no-control-regex -- XML forbids control characters.
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
  const data = rows
    .map(
      (r, i) =>
        '<row r="' +
        (i + 1) +
        '">' +
        r
          .map((v, j) => {
            const ref = String.fromCharCode(65 + j) + (i + 1)
            return (
              '<c r="' +
              ref +
              '" ' +
              (typeof v === 'number' && Number.isFinite(v)
                ? 't="n"><v>' + v + '</v>'
                : 't="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is>') +
              '</c>'
            )
          })
          .join('') +
        '</row>',
    )
    .join('')
  const ns = 'http://schemas.openxmlformats.org/'
  const rel = (kind, path) =>
    '<Relationships xmlns="' +
    ns +
    'package/2006/relationships"><Relationship Id="rId1" Type="' +
    ns +
    'officeDocument/2006/relationships/' +
    kind +
    '" Target="' +
    path +
    '"/></Relationships>'
  const sheet = ns + 'spreadsheetml/2006/main'
  return archive({
    '[Content_Types].xml':
      '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels': rel('officeDocument', 'xl/workbook.xml'),
    'xl/workbook.xml':
      '<workbook xmlns="' +
      sheet +
      '" xmlns:r="' +
      ns +
      'officeDocument/2006/relationships"><sheets><sheet name="SRT" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': rel('worksheet', 'worksheets/sheet1.xml'),
    'xl/worksheets/sheet1.xml':
      '<worksheet xmlns="' +
      sheet +
      '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="24" width="26" customWidth="1"/></cols><sheetData>' +
      data +
      '</sheetData></worksheet>',
  })
}
export function localFile(owner, operation, key, file) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('srt-files-' + owner, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('files')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result,
        tx = db.transaction('files', operation === 'get' ? 'readonly' : 'readwrite'),
        store = tx.objectStore('files')
      const result = operation === 'put' ? store.put(file, key) : store[operation](key)
      tx.oncomplete = () => {
        db.close()
        resolve(result.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}
