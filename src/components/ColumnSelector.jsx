function ColumnSelector({ columns, onSelect, onBack }) {
    return (
        <div className="text-center">
            <h3 className="mb-3 fw-bold">Select Category Column</h3>
            <p className="text-muted mb-4">
                Choose which column contains the categories for grouping your data
            </p>

            <div className="row g-3">
                {columns.map((column, index) => (
                    <div key={index} className="col-md-4 col-sm-6">
                        <div className="card h-100 border hover-shadow">
                            <div className="card-body d-flex flex-column">
                                <div className="mb-3">
                                    <span className="badge bg-primary rounded-pill">Column {index + 1}</span>
                                </div>
                                <h6 className="card-title text-truncate" title={column}>
                                    {column || `(Column ${index + 1})`}
                                </h6>
                                <p className="card-text small text-muted mt-auto">
                                    Contains category values for grouping
                                </p>
                                <button
                                    className="btn btn-outline-primary mt-2"
                                    onClick={() => onSelect(index)}
                                >
                                    <i className="bi bi-check-circle me-2"></i>
                                    Select This Column
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-5">
                <button className="btn btn-outline-secondary" onClick={onBack}>
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Upload
                </button>
            </div>
        </div>
    )
}

export default ColumnSelector