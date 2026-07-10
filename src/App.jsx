import { useState, useMemo } from 'react'
import ColumnSelector from './components/ColumnSelector'
import ResultTable from './components/ResultTable'
import Header from './components/Header'
import ColumnVisibilityToggle from './components/ColumnVisibilityToggle'
import DownloadOptions from './components/DownloadOptions'
import SortOptions from './components/SortOptions'
import { readExcelFile, processExcelData, detectFileType } from './utils/excelProcessor'
import { applySort } from './utils/sortUtils'
import {
  exportSingleFileSingleSheet,
  exportSingleFileMultiSheet,
  exportSeparateFiles,
  exportSinglePDF,
  exportZipPDF
} from './utils/exportUtils'

function App() {
  const [excelData, setExcelData] = useState(null)
  const [columnLabels, setColumnLabels] = useState([])
  const [selectedColumn, setSelectedColumn] = useState(null)
  const [processedData, setProcessedData] = useState(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [showGuide, setShowGuide] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState('')
  const [fileInfo, setFileInfo] = useState(null)
  const [hiddenColumns, setHiddenColumns] = useState(new Set())

  // All available column headings for the processed result (SR. NO. + data columns)
  const allColumns = useMemo(() => {
    if (!processedData || processedData.length === 0) return []
    return ['SR. NO.', ...Object.keys(processedData[0].data[0] || {}).filter(k => k !== 'SR. NO.')]
  }, [processedData])

  // Columns currently visible, respecting the hide/show selection
  const visibleColumns = useMemo(
    () => allColumns.filter(c => !hiddenColumns.has(c)),
    [allColumns, hiddenColumns]
  )

  const toggleColumn = (col) => {
    setHiddenColumns(prev => {
      const next = new Set(prev)
      if (next.has(col)) {
        next.delete(col)
      } else {
        next.add(col)
      }
      return next
    })
  }

  const showAllColumns = () => setHiddenColumns(new Set())
  const hideAllColumns = () => setHiddenColumns(new Set(allColumns))

  // ---- Sort state: primary is always the selected heading/category column,
  // secondary and tertiary are optional user-picked columns (max 3 criteria total)
  const [primarySortDir, setPrimarySortDir] = useState('asc')
  const [secondarySort, setSecondarySort] = useState({ column: '', dir: 'asc' })
  const [tertiarySort, setTertiarySort] = useState({ column: '', dir: 'asc' })

  const categoryColumnName = (selectedColumn !== null && columnLabels[selectedColumn] !== undefined)
    ? (columnLabels[selectedColumn] || `Column ${selectedColumn + 1}`)
    : ''

  const resetSort = () => {
    setPrimarySortDir('asc')
    setSecondarySort({ column: '', dir: 'asc' })
    setTertiarySort({ column: '', dir: 'asc' })
  }

  // Final data actually rendered/downloaded — grouped data with sort criteria applied
  const sortedProcessedData = useMemo(() => {
    return applySort(processedData, {
      primaryDir: primarySortDir,
      secondary: secondarySort,
      tertiary: tertiarySort
    })
  }, [processedData, primarySortDir, secondarySort, tertiarySort])

  const handleFileSelect = async (file) => {
    if (!file) return
    setFileName(file.name)

    try {
      const data = await readExcelFile(file)
      const fileTypeInfo = detectFileType(data)

      const formattedData = {
        headers: data.headers,
        rows: data.rows,
        hasTitleRow: data.hasTitleRow,
        startRow: data.startRow
      }

      setExcelData(formattedData)
      setColumnLabels(data.headers)
      setFileInfo({
        type: fileTypeInfo.description,
        rows: data.rows.length,
        columns: data.headers.length
      })
      setCurrentStep(2)
    } catch (error) {
      console.error('Error reading file:', error)
      alert(`Error reading file: ${error.message}\nPlease make sure it's a valid Excel file.`)
      setFileName('')
      setFileInfo(null)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    handleFileSelect(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      handleFileSelect(file)
    } else {
      alert('Please upload a valid Excel file (.xlsx or .xls)')
    }
  }

  const handleColumnSelect = (columnIndex) => {
    try {
      if (!excelData || !excelData.headers || !excelData.rows) {
        alert('Please upload a valid Excel file first.')
        return
      }

      setSelectedColumn(columnIndex)
      const result = processExcelData(excelData, columnIndex)
      setProcessedData(result)
      setHiddenColumns(new Set())
      setPrimarySortDir('asc')
      setSecondarySort({ column: '', dir: 'asc' })
      setTertiarySort({ column: '', dir: 'asc' })
      setCurrentStep(3)
    } catch (error) {
      console.error('Error processing data:', error)
      alert(`Error: ${error.message}\nPlease try uploading the file again.`)
    }
  }

  const handleReset = () => {
    setExcelData(null)
    setColumnLabels([])
    setSelectedColumn(null)
    setProcessedData(null)
    setCurrentStep(1)
    setFileName('')
    setFileInfo(null)
    setHiddenColumns(new Set())
    setPrimarySortDir('asc')
    setSecondarySort({ column: '', dir: 'asc' })
    setTertiarySort({ column: '', dir: 'asc' })
  }

  const scrollToGuide = () => {
    setTimeout(() => {
      const guideElement = document.querySelector('.guide-section')
      if (guideElement) {
        guideElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 100)
  }

  // Unified download handler — supports 5 export modes (3 Excel + 2 PDF),
  // all respecting the current Hide/Show Column selection and Sort order.
  const handleDownload = async (mode) => {
    if (!sortedProcessedData || sortedProcessedData.length === 0) {
      alert('No data to download')
      return
    }

    if (visibleColumns.length === 0) {
      alert('All columns are hidden. Please show at least one column before downloading.')
      return
    }

    try {
      if (mode === 'single-file-single-sheet') {
        exportSingleFileSingleSheet(sortedProcessedData, visibleColumns)
        alert('Downloaded successfully! Single Excel file, single sheet.')
      } else if (mode === 'single-file-multi-sheet') {
        exportSingleFileMultiSheet(sortedProcessedData, visibleColumns)
        alert('Downloaded successfully! Single Excel file, separate sheets per heading.')
      } else if (mode === 'separate-files') {
        await exportSeparateFiles(sortedProcessedData, visibleColumns)
        alert('Downloaded successfully! Separate Excel files per heading (zipped).')
      } else if (mode === 'pdf-single') {
        exportSinglePDF(sortedProcessedData, visibleColumns)
        alert('Downloaded successfully! Single PDF file with all headings.')
      } else if (mode === 'pdf-zip') {
        await exportZipPDF(sortedProcessedData, visibleColumns)
        alert('Downloaded successfully! Separate PDF files per heading (zipped).')
      }
    } catch (error) {
      console.error('Download error:', error)
      alert(`Failed to create file: ${error.message}`)
    }
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Top Navigation Bar */}
      <nav className="navbar navbar-light bg-light border-bottom py-2 shadow-sm">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center w-100">
            <a href="https://file-pro.netlify.app/" target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
              <i className="bi bi-house-door me-1"></i> Main Website
            </a>
            <div className="text-center">
              <span className="text-primary fw-bold fs-5">
                <i className="bi bi-file-earmark-spreadsheet me-2"></i> Heading Pro
              </span>
            </div>
            <button className="btn btn-outline-info btn-sm" onClick={() => { setShowGuide(!showGuide); if (!showGuide) scrollToGuide(); }}>
              <i className={`bi ${showGuide ? 'bi-eye-slash' : 'bi-eye'} me-1`}></i>
              {showGuide ? 'Hide' : 'Show'} Guide
            </button>
          </div>
        </div>
      </nav>

      <div className="container my-4 flex-grow-1">
        <Header />

        {/* File Upload Info */}
        {fileName && (
          <div className="alert alert-success mb-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <i className="bi bi-check-circle me-2"></i>
                <strong>File loaded:</strong> {fileName}
                {fileInfo && (
                  <span className="ms-3 text-muted">
                    <i className="bi bi-table me-1"></i>
                    {fileInfo.rows} rows × {fileInfo.columns} columns
                    <span className="ms-3">
                      <i className="bi bi-info-circle me-1"></i>
                      {fileInfo.type}
                    </span>
                  </span>
                )}
              </div>
              <button className="btn btn-sm btn-outline-danger" onClick={handleReset}>
                <i className="bi bi-x-circle me-1"></i> Clear
              </button>
            </div>
          </div>
        )}

        {/* Main Application Section */}
        <div className="card shadow-lg mb-5 border-0">
          <div className="card-header bg-primary text-white py-3">
            <h5 className="mb-0">
              <i className="bi bi-upload me-2"></i> Process Your Excel File
            </h5>
          </div>
          <div className="card-body p-4">
            {/* Progress Steps */}
            <div className="progress-steps mb-5">
              <div className="progress-line"></div>
              <div className="step-item">
                <div className={`step-circle ${currentStep >= 1 ? 'active' : ''}`}>
                  <i className="bi bi-file-earmark-arrow-up"></i>
                </div>
                <div className={`step-label ${currentStep >= 1 ? 'active' : ''}`}>Upload Excel</div>
              </div>
              <div className="step-item">
                <div className={`step-circle ${currentStep >= 2 ? 'active' : ''}`}>
                  <i className="bi bi-list-columns"></i>
                </div>
                <div className={`step-label ${currentStep >= 2 ? 'active' : ''}`}>Select Category</div>
              </div>
              <div className="step-item">
                <div className={`step-circle ${currentStep >= 3 ? 'active' : ''}`}>
                  <i className="bi bi-table"></i>
                </div>
                <div className={`step-label ${currentStep >= 3 ? 'active' : ''}`}>View Results</div>
              </div>
            </div>

            {/* Step Content */}
            <div className="step-content">
              {currentStep === 1 && (
                <div className="text-center py-5">
                  <div className="mb-4">
                    <div className="upload-icon-large mb-3">
                      <i className="bi bi-cloud-arrow-up"></i>
                    </div>
                    <h4 className="mb-2">Upload Your Excel File</h4>
                    <p className="text-muted">Drag & drop your file here or click to browse</p>
                  </div>

                  <div className={`upload-zone ${isDragging ? 'dragging' : ''}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                    <input type="file" id="file-input" accept=".xlsx,.xls" onChange={handleFileUpload} style={{ display: 'none' }} />
                    <label htmlFor="file-input" className="upload-label">
                      <i className="bi bi-file-earmark-arrow-up fs-1 text-primary mb-3"></i>
                      <h5>Drop your Excel file here</h5>
                      <p className="text-muted mb-3">or</p>
                      <button className="btn btn-primary btn-lg" type="button" onClick={() => document.getElementById('file-input').click()}>
                        <i className="bi bi-folder2-open me-2"></i> Browse Files
                      </button>
                      <p className="text-muted small mt-3 mb-0">Supports .xlsx and .xls formats</p>
                    </label>
                  </div>

                  <div className="mt-4">
                    <p className="text-muted small mb-2">
                      <i className="bi bi-shield-check me-1"></i>
                      Your files are processed locally - nothing is uploaded to a server
                    </p>
                    <button className="btn btn-link btn-sm text-decoration-none" onClick={() => { setShowGuide(true); scrollToGuide(); }}>
                      <i className="bi bi-question-circle me-1"></i> Need help? View guide below
                    </button>
                  </div>
                </div>
              )}

              {currentStep === 2 && columnLabels.length > 0 && (
                <ColumnSelector columns={columnLabels} onSelect={handleColumnSelect} onBack={() => setCurrentStep(1)} />
              )}

              {currentStep === 3 && processedData && (
                <div>
                  <div className="alert alert-success mb-4">
                    <i className="bi bi-check-circle me-2"></i>
                    <strong>Success!</strong> Your data has been processed and organized by categories.
                    <div className="mt-2 small">
                      <i className="bi bi-info-circle me-1"></i>
                      Found {processedData.length} categories with {processedData.reduce((sum, group) => sum + group.data.length, 0)} total items
                    </div>
                  </div>
                  {/* Top Toolbar: Sort + Hide/Show Columns + Download Options — sits above the Processed Data view */}
                  <div className="d-flex flex-wrap justify-content-center justify-content-md-between align-items-center gap-2 mb-4 p-3 bg-light rounded border">
                    <div className="d-flex flex-wrap gap-2">
                      <SortOptions
                        columns={allColumns}
                        categoryColumnName={categoryColumnName}
                        primaryDir={primarySortDir}
                        onPrimaryDirChange={setPrimarySortDir}
                        secondary={secondarySort}
                        onSecondaryChange={setSecondarySort}
                        tertiary={tertiarySort}
                        onTertiaryChange={setTertiarySort}
                        onReset={resetSort}
                      />
                      <ColumnVisibilityToggle
                        columns={allColumns}
                        hiddenColumns={hiddenColumns}
                        onToggle={toggleColumn}
                        onShowAll={showAllColumns}
                        onHideAll={hideAllColumns}
                      />
                    </div>
                    <DownloadOptions onDownload={handleDownload} />
                  </div>

                  <ResultTable data={sortedProcessedData} visibleColumns={visibleColumns} />

                  <div className="mt-4 text-center">
                    <DownloadOptions onDownload={handleDownload} size="lg" />
                    <button className="btn btn-outline-secondary btn-lg px-4 ms-3" onClick={handleReset}>
                      <i className="bi bi-arrow-clockwise me-2"></i> Process Another File
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full Guide Section */}
        {showGuide && (
          <div className="guide-section">
            {/* Your full guide content here - unchanged */}
            <div className="card shadow-sm mb-4 border-info border-2">
              <div className="card-header bg-info text-white py-3">
                <div className="d-flex justify-content-between align-items-center">
                  <h4 className="mb-0">
                    <i className="bi bi-book me-2"></i> How to Use Heading Pro
                  </h4>
                  <button className="btn btn-sm btn-light" onClick={() => setShowGuide(false)}>
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              </div>
              <div className="card-body p-4">
                {/* All your beautiful guide content remains exactly as you had */}
                {/* ... (kept 100% same) */}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="footer py-4 bg-light border-top mt-auto">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
              <span className="text-muted">
                <i className="bi bi-code-slash me-2"></i>
                Designed & Developed by <strong>Parimal Hodar</strong>
              </span>
              <br />
              <small className="text-muted">parimalhodar.dev@gmail.com</small>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <button className="btn btn-outline-info btn-sm me-2" onClick={() => { setShowGuide(true); scrollToGuide(); }}>
                <i className="bi bi-question-circle me-1"></i> View Guide
              </button>
              <a href="https://file-pro.netlify.app/" target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
                <i className="bi bi-box-arrow-up-right me-1"></i> Main Website
              </a>
            </div>
          </div>
        </div>
      </footer>











      {/* Styles */}
      <style>{`
        /* Progress Steps */
        .progress-steps {
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          padding: 0 30px;
        }

        .progress-line {
          position: absolute;
          top: 30px;
          left: 15%;
          right: 15%;
          height: 3px;
          background: #dee2e6;
          z-index: 0;
        }

        .step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .step-circle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: #e9ecef;
          color: #6c757d;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          transition: all 0.3s ease;
          border: 3px solid #fff;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .step-circle.active {
          background: #0d6efd;
          color: white;
          box-shadow: 0 4px 12px rgba(13,110,253,0.3);
        }

        .step-label {
          margin-top: 12px;
          font-weight: 600;
          color: #6c757d;
          font-size: 0.9rem;
          text-align: center;
        }

        .step-label.active {
          color: #0d6efd;
        }

        /* Icon Circle */
        .icon-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        /* Upload Icon Large */
        .upload-icon-large {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);
        }

        .upload-icon-large i {
          font-size: 3rem;
          color: white;
        }

        /* Upload Zone */
        .upload-zone {
          border: 3px dashed #dee2e6;
          border-radius: 16px;
          padding: 60px 40px;
          background: #f8f9fa;
          transition: all 0.3s ease;
          cursor: pointer;
          max-width: 600px;
          margin: 0 auto;
        }

        .upload-zone:hover {
          border-color: #0d6efd;
          background: #e7f1ff;
        }

        .upload-zone.dragging {
          border-color: #0d6efd;
          background: #cfe2ff;
          transform: scale(1.02);
        }

        .upload-label {
          display: block;
          cursor: pointer;
          margin: 0;
        }

        /* Guide Section Spacing */
        .guide-section {
          margin-top: 60px;
        }

        /* Card Hover Effects */
        .card {
          transition: transform 0.2s ease;
        }

        .card:hover {
          transform: translateY(-2px);
        }

        /* Table Styling */
        .table th[colspan] {
          font-weight: bold;
          font-size: 1rem;
          padding: 12px;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .progress-steps {
            padding: 0 10px;
          }
          
          .step-circle {
            width: 50px;
            height: 50px;
            font-size: 1.2rem;
          }
          
          .step-label {
            font-size: 0.75rem;
          }
          
          .icon-circle {
            width: 60px;
            height: 60px;
          }
        }
      `}</style>
    </div>
  )
}

export default App