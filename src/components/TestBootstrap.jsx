function TestBootstrap() {
    return (
        <div className="container mt-5">
            <h1 className="text-primary text-center">Bootstrap Test</h1>

            <div className="row mt-4">
                <div className="col-md-4">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="card-title text-success">
                                <i className="bi bi-check-circle me-2"></i>
                                Card 1
                            </h5>
                            <p className="card-text">This is a Bootstrap card with icons.</p>
                            <button className="btn btn-primary">Primary Button</button>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="card-title text-warning">
                                <i className="bi bi-exclamation-triangle me-2"></i>
                                Card 2
                            </h5>
                            <p className="card-text">Another Bootstrap card example.</p>
                            <button className="btn btn-success">Success Button</button>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="card-title text-danger">
                                <i className="bi bi-x-circle me-2"></i>
                                Card 3
                            </h5>
                            <p className="card-text">Third Bootstrap card.</p>
                            <button className="btn btn-danger">Danger Button</button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-4">
                <div className="alert alert-info">
                    <i className="bi bi-info-circle me-2"></i>
                    This is a Bootstrap alert
                </div>
            </div>
        </div>
    )
}

export default TestBootstrap