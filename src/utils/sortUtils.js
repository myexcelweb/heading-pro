// Natural, numeric-aware comparison — handles plain numbers, text, and
// mixed alphanumeric values like "A1", "A10", "A2" sensibly.
export const compareValues = (a, b) => {
    const sa = a === null || a === undefined ? '' : String(a).trim()
    const sb = b === null || b === undefined ? '' : String(b).trim()

    const na = parseFloat(sa)
    const nb = parseFloat(sb)
    const bothNumeric = sa !== '' && sb !== '' && !isNaN(na) && !isNaN(nb) &&
        /^-?\d+(\.\d+)?$/.test(sa) && /^-?\d+(\.\d+)?$/.test(sb)

    if (bothNumeric) return na - nb

    return sa.localeCompare(sb, undefined, { numeric: true, sensitivity: 'base' })
}

// Apply up to 3 sort criteria to the processed (grouped) data:
//   1. Primary  — always the selected heading/category column; controls the
//                 order the category groups/blocks appear in (asc/desc).
//   2. Secondary — an optional user-picked column; sorts rows within each group.
//   3. Tertiary  — an optional user-picked column; sub-sorts rows within each group.
//
// After sorting, "SR. NO." within each group is renumbered sequentially so
// it always matches what's displayed.
export const applySort = (processedData, { primaryDir = 'asc', secondary = null, tertiary = null } = {}) => {
    if (!processedData || processedData.length === 0) return processedData

    // Groups already arrive alphabetically sorted (ascending) by category.
    let groups = primaryDir === 'desc' ? [...processedData].reverse() : processedData

    const criteria = [secondary, tertiary].filter(c => c && c.column)

    groups = groups.map(group => {
        let rows = group.data
        if (criteria.length > 0) {
            rows = [...group.data].sort((a, b) => {
                for (const crit of criteria) {
                    const cmp = compareValues(a[crit.column], b[crit.column])
                    if (cmp !== 0) return crit.dir === 'desc' ? -cmp : cmp
                }
                return 0
            })
        }

        // Renumber SR. NO. to match the current display order
        if (rows.some(r => Object.prototype.hasOwnProperty.call(r, 'SR. NO.'))) {
            rows = rows.map((row, idx) => ({ ...row, 'SR. NO.': idx + 1 }))
        }

        return { ...group, data: rows }
    })

    return groups
}