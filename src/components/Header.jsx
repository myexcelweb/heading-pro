function Header() {
    return (
        <div className="text-center mb-4">
            {/* UPDATE THIS LINE */}
            <h1 className="display-5 fw-bold text-primary mb-3">
                <i className="bi bi-textarea-t me-2"></i>
                Heading Pro
            </h1>
            <p className="lead text-muted mb-4">
                Professional Excel heading creation and data organization tool
            </p>
            <div className="alert alert-info d-inline-block">
                <i className="bi bi-info-circle me-2"></i>
                Upload Excel → Select Category → Get Organized Output with Headings
            </div>
        </div>
    )
}

export default Header