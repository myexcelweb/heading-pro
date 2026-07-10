import * as XLSX from 'xlsx'
import JSZip from 'jszip'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

// Turn a category name into a safe, unique file/sheet base name
const makeUniqueName = (category, usedNames, maxLen = 31) => {
    let name = String(category).replace(/[\\/:*?"<>|[\]]/g, ' ').trim()
    if (!name) name = 'Sheet'
    name = name.slice(0, maxLen)

    let finalName = name
    let counter = 1
    while (usedNames.has(finalName.toUpperCase())) {
        const suffix = ` (${counter})`
        finalName = name.slice(0, maxLen - suffix.length) + suffix
        counter++
    }
    usedNames.add(finalName.toUpperCase())
    return finalName
}

// Build the [headers, ...rows] matrix for one category group, restricted to visible columns
const buildGroupRows = (group, visibleColumns) => {
    const rows = [visibleColumns]
    group.data.forEach(row => {
        rows.push(visibleColumns.map(h => row[h] ?? ''))
    })
    return rows
}

// Style a single category worksheet: merged bold title row + bold header row
const styleGroupSheet = (ws, category, colCount) => {
    ws['!merges'] = ws['!merges'] || []
    ws['!merges'].push({ s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } })

    const titleCell = XLSX.utils.encode_cell({ r: 0, c: 0 })
    ws[titleCell] = {
        v: category.toUpperCase(),
        t: 's',
        s: {
            font: { bold: true, sz: 16, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '1f4e79' } },
            alignment: { horizontal: 'center', vertical: 'center' }
        }
    }

    for (let c = 0; c < colCount; c++) {
        const cell = XLSX.utils.encode_cell({ r: 1, c })
        if (ws[cell]) {
            ws[cell].s = {
                font: { bold: true },
                fill: { fgColor: { rgb: 'd6e3f0' } },
                alignment: { horizontal: 'center' }
            }
        }
    }

    ws['!cols'] = Array(colCount).fill({ wch: 18 })
}

// Turn a category name into a valid, unique Excel sheet name (<=31 chars, no illegal chars)
const makeSheetName = (category, usedNames) => makeUniqueName(category, usedNames, 31)

const timestamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')

// -------------------------------------------------------------------------
// OPTION 1: Single Excel file, single sheet (all categories stacked with
// merged bold heading rows) — this is the current/original project behavior.
// -------------------------------------------------------------------------
export const exportSingleFileSingleSheet = (processedData, visibleColumns) => {
    if (!processedData || processedData.length === 0) throw new Error('No data to download')

    const wb = XLSX.utils.book_new()
    const wsData = []

    processedData.forEach(group => {
        wsData.push([group.category.toUpperCase()])
        wsData.push(visibleColumns)
        group.data.forEach(row => {
            wsData.push(visibleColumns.map(h => row[h] ?? ''))
        })
        wsData.push([]) // spacer row between groups
    })

    const ws = XLSX.utils.aoa_to_sheet(wsData)
    ws['!merges'] = []
    let rowIndex = 0
    const colCount = visibleColumns.length

    processedData.forEach(group => {
        const dataRows = group.data.length

        ws['!merges'].push({
            s: { r: rowIndex, c: 0 },
            e: { r: rowIndex, c: colCount - 1 }
        })

        const titleCell = XLSX.utils.encode_cell({ r: rowIndex, c: 0 })
        ws[titleCell] = {
            v: group.category.toUpperCase(),
            t: 's',
            s: {
                font: { bold: true, sz: 16, color: { rgb: 'FFFFFF' } },
                fill: { fgColor: { rgb: '1f4e79' } },
                alignment: { horizontal: 'center', vertical: 'center' }
            }
        }

        visibleColumns.forEach((_, i) => {
            const cell = XLSX.utils.encode_cell({ r: rowIndex + 1, c: i })
            if (ws[cell]) {
                ws[cell].s = {
                    font: { bold: true },
                    fill: { fgColor: { rgb: 'd6e3f0' } },
                    alignment: { horizontal: 'center' }
                }
            }
        })

        rowIndex += 2 + dataRows + 1
    })

    ws['!cols'] = Array(colCount).fill({ wch: 18 })

    XLSX.utils.book_append_sheet(wb, ws, 'Organized Data')
    XLSX.writeFile(wb, `Heading-Pro-Output-${timestamp()}.xlsx`)
}

// -------------------------------------------------------------------------
// OPTION 2: Single Excel file, separate sheet per category/heading
// -------------------------------------------------------------------------
export const exportSingleFileMultiSheet = (processedData, visibleColumns) => {
    if (!processedData || processedData.length === 0) throw new Error('No data to download')

    const wb = XLSX.utils.book_new()
    const usedNames = new Set()
    const colCount = visibleColumns.length

    processedData.forEach(group => {
        const rows = buildGroupRows(group, visibleColumns)
        const ws = XLSX.utils.aoa_to_sheet([[group.category.toUpperCase()], ...rows])
        styleGroupSheet(ws, group.category, colCount)
        const sheetName = makeSheetName(group.category, usedNames)
        XLSX.utils.book_append_sheet(wb, ws, sheetName)
    })

    XLSX.writeFile(wb, `Heading-Pro-Output-${timestamp()}.xlsx`)
}

// -------------------------------------------------------------------------
// OPTION 3: Separate Excel file per category/heading, bundled into one .zip
// -------------------------------------------------------------------------
export const exportSeparateFiles = async (processedData, visibleColumns) => {
    if (!processedData || processedData.length === 0) throw new Error('No data to download')

    const zip = new JSZip()
    const usedFileNames = new Set()
    const colCount = visibleColumns.length

    processedData.forEach(group => {
        const wb = XLSX.utils.book_new()
        const rows = buildGroupRows(group, visibleColumns)
        const ws = XLSX.utils.aoa_to_sheet([[group.category.toUpperCase()], ...rows])
        styleGroupSheet(ws, group.category, colCount)
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')

        const fileName = makeUniqueName(group.category, usedFileNames, 200)

        const wbArray = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
        zip.file(`${fileName}.xlsx`, wbArray)
    })

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(zipBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Heading-Pro-Output-${timestamp()}.zip`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}

// Draw one category's heading bar + data table into a jsPDF document at the
// current page. Assumes the page is already the intended active page.
const drawGroupIntoDoc = (doc, group, visibleColumns) => {
    const pageWidth = doc.internal.pageSize.getWidth()
    const marginX = 30

    // Heading bar
    doc.setFillColor(31, 78, 121)
    doc.rect(marginX, 28, pageWidth - marginX * 2, 26, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(13)
    doc.setFont(undefined, 'bold')
    doc.text(String(group.category).toUpperCase(), marginX + 10, 45)
    doc.setTextColor(0, 0, 0)

    const body = group.data.map(row => visibleColumns.map(h => String(row[h] ?? '')))

    autoTable(doc, {
        head: [visibleColumns],
        body,
        startY: 66,
        margin: { left: marginX, right: marginX },
        styles: {
            fontSize: 8,
            cellPadding: 5,
            overflow: 'linebreak',
            lineColor: [200, 200, 200],
            lineWidth: 0.4
        },
        headStyles: { fillColor: [31, 78, 121], textColor: [255, 255, 255], fontStyle: 'bold' },
        bodyStyles: { fillColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [201, 219, 240] }
    })
}

const newPdfDoc = (visibleColumns) => {
    const orientation = visibleColumns.length > 6 ? 'landscape' : 'portrait'
    return new jsPDF({ orientation, unit: 'pt', format: 'a4' })
}

// -------------------------------------------------------------------------
// OPTION 4: Single PDF file containing every heading, one after another
// -------------------------------------------------------------------------
export const exportSinglePDF = (processedData, visibleColumns) => {
    if (!processedData || processedData.length === 0) throw new Error('No data to download')

    const doc = newPdfDoc(visibleColumns)

    processedData.forEach((group, idx) => {
        if (idx > 0) doc.addPage()
        drawGroupIntoDoc(doc, group, visibleColumns)
    })

    doc.save(`Heading-Pro-Output-${timestamp()}.pdf`)
}

// -------------------------------------------------------------------------
// OPTION 5: Separate PDF file per heading, bundled into one .zip
// -------------------------------------------------------------------------
export const exportZipPDF = async (processedData, visibleColumns) => {
    if (!processedData || processedData.length === 0) throw new Error('No data to download')

    const zip = new JSZip()
    const usedFileNames = new Set()

    processedData.forEach(group => {
        const doc = newPdfDoc(visibleColumns)
        drawGroupIntoDoc(doc, group, visibleColumns)

        const fileName = makeUniqueName(group.category, usedFileNames, 200)
        const pdfArrayBuffer = doc.output('arraybuffer')
        zip.file(`${fileName}.pdf`, pdfArrayBuffer)
    })

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(zipBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Heading-Pro-Output-PDF-${timestamp()}.zip`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}