import * as XLSX from 'xlsx'

export const readExcelFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
            try {
                const data = e.target.result
                const workbook = XLSX.read(data, { type: 'binary' })
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]]

                // Try to get data with header first
                let jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 })

                if (jsonData.length === 0) {
                    // Try alternative method if no data found
                    jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 'A' })
                }

                // If still no data, reject
                if (jsonData.length === 0) {
                    reject(new Error('Excel file appears to be empty'))
                    return
                }

                // Clean the data - remove completely empty rows
                jsonData = jsonData.filter(row => {
                    if (Array.isArray(row)) {
                        return row.some(cell => cell !== null && cell !== '' && cell !== undefined)
                    }
                    return row !== null && row !== undefined
                })

                // Handle different formats
                let headers, rows, startRow

                // Check if we have at least 2 rows
                if (jsonData.length >= 2) {
                    const firstRow = jsonData[0] || []
                    const secondRow = jsonData[1] || []

                    // Convert to arrays if they're objects
                    const firstRowArray = Array.isArray(firstRow) ? firstRow : Object.values(firstRow)
                    const secondRowArray = Array.isArray(secondRow) ? secondRow : Object.values(secondRow)

                    // Check if first row looks like a title
                    const firstRowValues = firstRowArray.filter(val =>
                        val !== null && val !== '' && val !== undefined
                    )
                    const secondRowValues = secondRowArray.filter(val =>
                        val !== null && val !== '' && val !== undefined
                    )

                    if (firstRowValues.length === 1 || firstRowValues.length < secondRowValues.length) {
                        // First row is likely a title, second row is headers
                        headers = secondRowArray
                        rows = jsonData.slice(2)
                        startRow = 2
                    } else {
                        // First row is headers
                        headers = firstRowArray
                        rows = jsonData.slice(1)
                        startRow = 1
                    }
                } else if (jsonData.length === 1) {
                    // Only one row - assume it's headers
                    headers = Array.isArray(jsonData[0]) ? jsonData[0] : Object.values(jsonData[0])
                    rows = []
                    startRow = 1
                } else {
                    reject(new Error('No data found in Excel file'))
                    return
                }

                // Clean headers - convert to string and trim
                const cleanedHeaders = headers.map(header => {
                    if (header === null || header === undefined) return ''
                    return String(header).trim()
                })

                // Process rows
                const cleanedRows = rows.map(row => {
                    if (Array.isArray(row)) {
                        return cleanedHeaders.map((_, index) => {
                            const value = row[index]
                            return value !== undefined ? value : ''
                        })
                    } else if (typeof row === 'object' && row !== null) {
                        // Handle object format (from sheet_to_json without header: 1)
                        return cleanedHeaders.map(header => {
                            const value = row[header]
                            return value !== undefined ? value : ''
                        })
                    } else {
                        return cleanedHeaders.map(() => '')
                    }
                })

                resolve({
                    headers: cleanedHeaders,
                    rows: cleanedRows,
                    startRow,
                    hasTitleRow: startRow === 2,
                    rawData: jsonData
                })
            } catch (error) {
                console.error('Error in readExcelFile:', error)
                reject(error)
            }
        }
        reader.onerror = (error) => {
            console.error('FileReader error:', error)
            reject(new Error('Failed to read file'))
        }
        reader.readAsBinaryString(file)
    })
}

export const processExcelData = (data, categoryColumnIndex, sortGroups = true) => {
    console.log('processExcelData called with:', {
        data: data,
        categoryColumnIndex: categoryColumnIndex,
        headers: data?.headers,
        rowsCount: data?.rows?.length,
        sortGroups: sortGroups
    })

    if (!data || !data.headers || !data.rows) {
        throw new Error('Invalid data format. Please upload the file again.')
    }

    const { headers, rows } = data

    if (!headers.length) {
        throw new Error('No headers found in the Excel file')
    }

    if (categoryColumnIndex < 0 || categoryColumnIndex >= headers.length) {
        throw new Error(`Invalid category column selected. Please select a column between 1 and ${headers.length}`)
    }

    const dataColumns = detectDataColumns(headers, rows)

    console.log('Detected data columns:', dataColumns)

    if (dataColumns.start === null || dataColumns.end === null) {
        throw new Error('No data columns detected. Please check if your Excel file has data.')
    }

    const groupedData = {}

    rows.forEach((row, rowIndex) => {
        const category = row[categoryColumnIndex]

        if (category === null || category === '' || category === undefined) {
            return // Skip rows with empty category
        }

        const categoryKey = String(category).trim()

        if (!groupedData[categoryKey]) {
            groupedData[categoryKey] = {
                category: categoryKey,
                data: [],
                serialNumber: 1
            }
        }

        const dataRow = {
            'SR. NO.': groupedData[categoryKey].serialNumber++,
            ...extractDataRow(row, dataColumns.start, dataColumns.end, headers)
        }

        groupedData[categoryKey].data.push(dataRow)
    })

    // Convert to array and sort if requested
    let result = Object.values(groupedData)

    if (sortGroups) {
        result = sortGroupsAlphabetically(result)
    }

    console.log('Grouped data result:', result)
    return result
}

// Function to sort groups alphabetically (A, B, C, etc.)
const sortGroupsAlphabetically = (groups) => {
    return groups.sort((a, b) => {
        const catA = a.category.toString().toUpperCase()
        const catB = b.category.toString().toUpperCase()

        // Handle numeric categories (1, 2, 3...)
        if (!isNaN(catA) && !isNaN(catB)) {
            return Number(catA) - Number(catB)
        }

        // Handle alphanumeric categories (A1, A2, B1, etc.)
        const numA = catA.match(/\d+/) ? parseInt(catA.match(/\d+/)[0]) : 0
        const numB = catB.match(/\d+/) ? parseInt(catB.match(/\d+/)[0]) : 0
        const textA = catA.replace(/\d+/g, '')
        const textB = catB.replace(/\d+/g, '')

        if (textA === textB) {
            return numA - numB
        }

        return catA.localeCompare(catB)
    })
}

const detectDataColumns = (headers, rows) => {
    let start = null
    let end = null

    for (let col = 0; col < headers.length; col++) {
        const hasData = rows.some(row => {
            const value = row[col]
            return value !== null && value !== '' && value !== undefined
        })

        if (hasData) {
            if (start === null) start = col
            end = col
        }
    }

    // If no data found in any column, check if we have headers but no data rows
    if (start === null && rows.length === 0) {
        // If we have headers but no data rows, include all columns
        start = 0
        end = headers.length - 1
    }

    return { start, end }
}

const extractDataRow = (row, startCol, endCol, headers) => {
    const dataRow = {}
    for (let col = startCol; col <= endCol; col++) {
        const header = headers[col] || `Column ${col + 1}`
        const value = row[col] !== undefined ? row[col] : ''
        dataRow[header] = value
    }
    return dataRow
}

// Helper function to detect file type
export const detectFileType = (data) => {
    const { hasTitleRow, startRow } = data
    return {
        type: hasTitleRow ? 'with_title_row' : 'standard',
        description: hasTitleRow
            ? 'Excel with title row (row 1) and headers (row 2)'
            : 'Standard Excel (headers in row 1)',
        startRow
    }
}

// New function to sort groups in custom order
export const sortGroupsWithCustomOrder = (groups, customOrder = []) => {
    if (customOrder.length === 0) {
        return sortGroupsAlphabetically(groups)
    }

    return groups.sort((a, b) => {
        const indexA = customOrder.indexOf(a.category.toString().toUpperCase())
        const indexB = customOrder.indexOf(b.category.toString().toUpperCase())

        // If both are in custom order, sort by that order
        if (indexA !== -1 && indexB !== -1) {
            return indexA - indexB
        }

        // If only one is in custom order, it comes first
        if (indexA !== -1) return -1
        if (indexB !== -1) return 1

        // If neither is in custom order, sort alphabetically
        return a.category.toString().toUpperCase().localeCompare(b.category.toString().toUpperCase())
    })
}