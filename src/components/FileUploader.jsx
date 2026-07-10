import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { readExcelFile, detectFileType } from '../utils/excelProcessor'

function FileUploader({ onFileUpload }) {
    const [fileName, setFileName] = useState('')
    const [fileType, setFileType] = useState('')

    const onDrop = useCallback(async (acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            try {
                const file = acceptedFiles[0]
                setFileName(file.name)

                const data = await readExcelFile(file)
                const typeInfo = detectFileType(data)
                setFileType(typeInfo.description)

                onFileUpload(data, data.headers)
            } catch (error) {
                alert(`Error reading file: ${error.message}`)
                setFileName('')
                setFileType('')
            }
        }
    }, [onFileUpload])

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
            'application/vnd.ms-excel': ['.xls'],
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsm'],
            'application/vnd.openxmlformats-officedocument.spreadsheetml.template': ['.xltx']
        },
        maxFiles: 1
    })

    return (
        <div className="text-center p-4">
            <div
                {...getRootProps()}
                className={`dropzone border border-3 rounded-4 p-5 ${isDragActive ? 'border-primary bg-primary bg-opacity-10' : 'border-secondary'}`}
                style={{ cursor: 'pointer', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
            >
                <input {...getInputProps()} />
                <div className="mb-4">
                    <i className={`bi bi-file-earmark-excel display-1 ${isDragActive ? 'text-primary' : 'text-secondary'}`}></i>
                </div>
                {isDragActive ? (
                    <>
                        <h4 className="text-primary fw-bold">Drop your Excel file here!</h4>
                        <p className="text-muted">Release to upload</p>
                    </>
                ) : (
                    <>
                        <h4 className="fw-bold mb-3">Drag & drop your Excel file</h4>
                        <p className="text-muted mb-4">or click to browse files</p>
                        <button className="btn btn-primary btn-lg px-4">
                            <i className="bi bi-upload me-2"></i>
                            Browse Files
                        </button>
                    </>
                )}

                {/* File info display */}
                {fileName && (
                    <div className="mt-4">
                        <div className="alert alert-success d-inline-block">
                            <i className="bi bi-check-circle me-2"></i>
                            <strong>File loaded:</strong> {fileName}
                        </div>
                        {fileType && (
                            <div className="alert alert-info d-inline-block mt-2">
                                <i className="bi bi-info-circle me-2"></i>
                                {fileType}
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-4">
                    <div className="row">
                        <div className="col-md-6">
                            <div className="card border-primary mb-3">
                                <div className="card-header bg-primary text-white small">
                                    <i className="bi bi-type me-1"></i>
                                    Type 1: Standard Excel
                                </div>
                                <div className="card-body p-2">
                                    <table className="table table-sm table-bordered mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Category</th>
                                                <th>Product</th>
                                                <th>Price</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>Electronics</td>
                                                <td>Laptop</td>
                                                <td>$999</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="card border-success mb-3">
                                <div className="card-header bg-success text-white small">
                                    <i className="bi bi-type-h1 me-1"></i>
                                    Type 2: With Title Row
                                </div>
                                <div className="card-body p-2">
                                    <table className="table table-sm table-bordered mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th colSpan="3" className="text-center bg-info text-white">
                                                    Sales Report
                                                </th>
                                            </tr>
                                            <tr>
                                                <th>Category</th>
                                                <th>Product</th>
                                                <th>Price</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>Electronics</td>
                                                <td>Laptop</td>
                                                <td>$999</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                    <small className="text-muted">
                        <i className="bi bi-filetype-xlsx me-1"></i>
                        Supports both formats automatically
                    </small>
                </div>
            </div>
        </div>
    )
}

export default FileUploader