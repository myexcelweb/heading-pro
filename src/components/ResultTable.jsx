function ResultTable({ data, visibleColumns }) {
    if (!data || data.length === 0) {
        return (
            <div className="alert alert-warning text-center">
                No data to display
            </div>
        )
    }

    const allHeaders = ['SR. NO.', ...Object.keys(data[0].data[0] || {}).filter(key => key !== 'SR. NO.')]

    // Respect hide/show column selection; fall back to all headers if not provided
    const headers = visibleColumns && visibleColumns.length > 0 ? visibleColumns : allHeaders

    if (headers.length === 0) {
        return (
            <div className="alert alert-warning text-center">
                <i className="bi bi-eye-slash me-2"></i>
                All columns are hidden. Use the Columns menu to show at least one column.
            </div>
        )
    }

    return (
        <div className="result-table">
            <h3 className="mb-3 text-center">Processed Data</h3>

            {data.map((group, groupIndex) => (
                <div key={groupIndex} className="mb-5">
                    {/* Category Header */}
                    <div className="category-header bg-primary text-white p-3 rounded mb-3 text-center">
                        <h4 className="mb-0">
                            <i className="bi bi-tag-fill me-2"></i>
                            {group.category}
                        </h4>
                    </div>

                    {/* Data Table */}
                    <div className="table-responsive">
                        <table className="table table-striped table-hover table-bordered">
                            <thead className="table-dark">
                                <tr>
                                    {headers.map((header, idx) => (
                                        <th key={idx}>{header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {group.data.map((row, rowIndex) => (
                                    <tr key={rowIndex}>
                                        {headers.map((header, colIndex) => (
                                            <td key={colIndex}>{row[header] || ''}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default ResultTable
